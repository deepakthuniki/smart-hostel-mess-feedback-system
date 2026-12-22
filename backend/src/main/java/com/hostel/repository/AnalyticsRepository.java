package com.hostel.repository;

import com.hostel.model.AnalyticsSummary;
import com.hostel.model.MealRatingAnalytics;
import com.hostel.model.RecurringComplaintAnalytics;
import com.hostel.model.WeeklyFeedbackAnalytics;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.sql.Date;
import java.sql.Timestamp;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Repository
public class AnalyticsRepository {

    private static final double LOW_RATING_THRESHOLD = 3.0;
    private static final DateTimeFormatter LABEL_FORMAT = DateTimeFormatter.ofPattern("MMM dd");

    private final JdbcTemplate jdbcTemplate;

    public AnalyticsRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public AnalyticsSummary getSummary() {
        long totalStudents = queryLong("SELECT COUNT(1) FROM USERS WHERE ROLE = 'STUDENT'");
        long totalFeedback = queryLong("SELECT COUNT(1) FROM FEEDBACK");
        long totalComplaints = queryLong("SELECT COUNT(1) FROM COMPLAINTS");
        long openComplaints = queryLong("SELECT COUNT(1) FROM COMPLAINTS WHERE STATUS = 'OPEN'");
        long inProgressComplaints = queryLong("SELECT COUNT(1) FROM COMPLAINTS WHERE STATUS = 'IN_PROGRESS'");
        long resolvedComplaints = queryLong("SELECT COUNT(1) FROM COMPLAINTS WHERE STATUS = 'RESOLVED'");

        Double avg = jdbcTemplate.queryForObject(
                "SELECT COALESCE(ROUND(AVG(RATING), 2), 0) FROM FEEDBACK", Double.class);
        double averageRating = avg != null ? roundTwo(avg) : 0.0;

        return new AnalyticsSummary(
                totalStudents,
                totalFeedback,
                totalComplaints,
                openComplaints,
                inProgressComplaints,
                resolvedComplaints,
                averageRating
        );
    }

    public List<MealRatingAnalytics> getMealRatings() {
        String sql = """
                SELECT
                    ml.MEAL_ID,
                    ml.MEAL_NAME,
                    m.MEAL_TYPE,
                    ROUND(AVG(f.RATING), 2) AS AVG_RATING,
                    COUNT(f.FEEDBACK_ID) AS RATING_COUNT
                FROM FEEDBACK f
                JOIN MENU m ON f.MENU_ID = m.MENU_ID
                JOIN MEALS ml ON m.MEAL_ID = ml.MEAL_ID
                GROUP BY ml.MEAL_ID, ml.MEAL_NAME, m.MEAL_TYPE
                ORDER BY AVG_RATING ASC, ml.MEAL_NAME ASC
                """;
        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            double avg = roundTwo(rs.getDouble("AVG_RATING"));
            return new MealRatingAnalytics(
                    rs.getLong("MEAL_ID"),
                    rs.getString("MEAL_NAME"),
                    rs.getString("MEAL_TYPE"),
                    avg,
                    rs.getLong("RATING_COUNT"),
                    avg < LOW_RATING_THRESHOLD
            );
        });
    }

    public List<WeeklyFeedbackAnalytics> getWeeklyFeedbackTrends() {
        LocalDate today = LocalDate.now();
        LocalDate startDate = today.minusDays(6);

        String sql = """
                SELECT
                    TRUNC(FEEDBACK_DATE) AS FEEDBACK_DAY,
                    ROUND(AVG(RATING), 2) AS AVG_RATING,
                    COUNT(FEEDBACK_ID) AS FEEDBACK_COUNT
                FROM FEEDBACK
                WHERE FEEDBACK_DATE >= ?
                GROUP BY TRUNC(FEEDBACK_DATE)
                ORDER BY FEEDBACK_DAY ASC
                """;

        Map<LocalDate, WeeklyFeedbackAnalytics> byDay = new LinkedHashMap<>();
        for (int i = 0; i < 7; i++) {
            LocalDate day = startDate.plusDays(i);
            byDay.put(day, new WeeklyFeedbackAnalytics(day, day.format(LABEL_FORMAT), 0.0, 0L));
        }

        Timestamp startTs = Timestamp.valueOf(startDate.atStartOfDay());
        jdbcTemplate.query(sql, rs -> {
            Date daySql = rs.getDate("FEEDBACK_DAY");
            if (daySql != null) {
                LocalDate day = daySql.toLocalDate();
                if (byDay.containsKey(day)) {
                    byDay.put(day, new WeeklyFeedbackAnalytics(
                            day,
                            day.format(LABEL_FORMAT),
                            roundTwo(rs.getDouble("AVG_RATING")),
                            rs.getLong("FEEDBACK_COUNT")
                    ));
                }
            }
        }, startTs);

        return new ArrayList<>(byDay.values());
    }

    public Map<String, Long> getComplaintStatusCounts() {
        Map<String, Long> counts = new LinkedHashMap<>();
        counts.put("OPEN", 0L);
        counts.put("IN_PROGRESS", 0L);
        counts.put("RESOLVED", 0L);

        String sql = "SELECT STATUS, COUNT(1) AS CNT FROM COMPLAINTS GROUP BY STATUS";
        jdbcTemplate.query(sql, rs -> {
            String status = rs.getString("STATUS");
            if (status != null) {
                counts.put(status, rs.getLong("CNT"));
            }
        });
        return counts;
    }

    public List<RecurringComplaintAnalytics> getRecurringComplaints() {
        long totalComplaints = queryLong("SELECT COUNT(1) FROM COMPLAINTS");
        if (totalComplaints == 0) {
            return List.of();
        }

        String sql = """
                SELECT
                    CATEGORY,
                    COUNT(1) AS COMPLAINT_COUNT,
                    SUM(CASE WHEN STATUS = 'OPEN' THEN 1 ELSE 0 END) AS OPEN_COUNT,
                    MAX(COMPLAINT_DATE) AS LATEST_REPORTED_AT
                FROM (
                    SELECT
                        STATUS,
                        COMPLAINT_DATE,
                        CASE
                            WHEN LOWER(TITLE || ' ' || DESCRIPTION) LIKE '%hygiene%'
                              OR LOWER(TITLE || ' ' || DESCRIPTION) LIKE '%clean%'
                              OR LOWER(TITLE || ' ' || DESCRIPTION) LIKE '%unclean%'
                              OR LOWER(TITLE || ' ' || DESCRIPTION) LIKE '%dirty%'
                              OR LOWER(TITLE || ' ' || DESCRIPTION) LIKE '%insect%'
                              OR LOWER(TITLE || ' ' || DESCRIPTION) LIKE '%stained%'
                                THEN 'Hygiene & Cleanliness'
                            WHEN LOWER(TITLE || ' ' || DESCRIPTION) LIKE '%cold%'
                              OR LOWER(TITLE || ' ' || DESCRIPTION) LIKE '%lukewarm%'
                              OR LOWER(TITLE || ' ' || DESCRIPTION) LIKE '%temperature%'
                              OR LOWER(TITLE || ' ' || DESCRIPTION) LIKE '%warmer%'
                                THEN 'Food Temperature'
                            WHEN LOWER(TITLE || ' ' || DESCRIPTION) LIKE '%oil%'
                              OR LOWER(TITLE || ' ' || DESCRIPTION) LIKE '%oily%'
                              OR LOWER(TITLE || ' ' || DESCRIPTION) LIKE '%spicy%'
                              OR LOWER(TITLE || ' ' || DESCRIPTION) LIKE '%greasy%'
                                THEN 'Oil & Spice Level'
                            WHEN LOWER(TITLE || ' ' || DESCRIPTION) LIKE '%undercooked%'
                              OR LOWER(TITLE || ' ' || DESCRIPTION) LIKE '%raw%'
                              OR LOWER(TITLE || ' ' || DESCRIPTION) LIKE '%hard%'
                                THEN 'Undercooked Food'
                            WHEN LOWER(TITLE || ' ' || DESCRIPTION) LIKE '%water%'
                              OR LOWER(TITLE || ' ' || DESCRIPTION) LIKE '%cooler%'
                              OR LOWER(TITLE || ' ' || DESCRIPTION) LIKE '%dispenser%'
                                THEN 'Drinking Water'
                            WHEN LOWER(TITLE || ' ' || DESCRIPTION) LIKE '%portion%'
                              OR LOWER(TITLE || ' ' || DESCRIPTION) LIKE '%quantity%'
                              OR LOWER(TITLE || ' ' || DESCRIPTION) LIKE '%refill%'
                              OR LOWER(TITLE || ' ' || DESCRIPTION) LIKE '%short%'
                                THEN 'Quantity & Portions'
                            WHEN LOWER(TITLE || ' ' || DESCRIPTION) LIKE '%late%'
                              OR LOWER(TITLE || ' ' || DESCRIPTION) LIKE '%delay%'
                              OR LOWER(TITLE || ' ' || DESCRIPTION) LIKE '%timing%'
                              OR LOWER(TITLE || ' ' || DESCRIPTION) LIKE '%queue%'
                                THEN 'Service & Timing'
                            WHEN LOWER(TITLE || ' ' || DESCRIPTION) LIKE '%salt%'
                              OR LOWER(TITLE || ' ' || DESCRIPTION) LIKE '%taste%'
                              OR LOWER(TITLE || ' ' || DESCRIPTION) LIKE '%stale%'
                              OR LOWER(TITLE || ' ' || DESCRIPTION) LIKE '%sour%'
                                THEN 'Taste & Freshness'
                            ELSE 'Other Quality Issues'
                        END AS CATEGORY
                    FROM COMPLAINTS
                ) categorized
                GROUP BY CATEGORY
                ORDER BY COMPLAINT_COUNT DESC, CATEGORY ASC
                """;

        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            long count = rs.getLong("COMPLAINT_COUNT");
            Timestamp latestTs = rs.getTimestamp("LATEST_REPORTED_AT");
            double pct = roundTwo((count * 100.0) / totalComplaints);
            return new RecurringComplaintAnalytics(
                    rs.getString("CATEGORY"),
                    count,
                    rs.getLong("OPEN_COUNT"),
                    pct,
                    latestTs != null ? latestTs.toLocalDateTime() : null
            );
        });
    }

    private long queryLong(String sql) {
        Long value = jdbcTemplate.queryForObject(sql, Long.class);
        return value != null ? value : 0L;
    }

    private double roundTwo(double value) {
        return BigDecimal.valueOf(value).setScale(2, RoundingMode.HALF_UP).doubleValue();
    }
}
