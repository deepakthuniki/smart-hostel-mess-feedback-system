package com.hostel.repository;

import com.hostel.model.FeedbackResponse;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.Date;
import java.sql.PreparedStatement;
import java.sql.Timestamp;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Repository
public class FeedbackRepository {

    private final JdbcTemplate jdbcTemplate;

    private static final String BASE_FEEDBACK_SELECT = """
            SELECT
                f.FEEDBACK_ID,
                f.USER_ID,
                u.FULL_NAME AS STUDENT_NAME,
                u.EMAIL AS STUDENT_EMAIL,
                f.MENU_ID,
                m.MEAL_ID,
                ml.MEAL_NAME,
                m.MEAL_TYPE,
                m.MENU_DATE,
                f.RATING,
                f.COMMENTS,
                f.FEEDBACK_DATE
            FROM FEEDBACK f
            JOIN USERS u ON f.USER_ID = u.USER_ID
            JOIN MENU m ON f.MENU_ID = m.MENU_ID
            JOIN MEALS ml ON m.MEAL_ID = ml.MEAL_ID
            WHERE 1 = 1
            """;

    private static final RowMapper<FeedbackResponse> FEEDBACK_ROW_MAPPER = (rs, rowNum) -> {
        Date menuDate = rs.getDate("MENU_DATE");
        Timestamp feedbackTs = rs.getTimestamp("FEEDBACK_DATE");
        return new FeedbackResponse(
                rs.getLong("FEEDBACK_ID"),
                rs.getLong("USER_ID"),
                rs.getString("STUDENT_NAME"),
                rs.getString("STUDENT_EMAIL"),
                rs.getLong("MENU_ID"),
                rs.getLong("MEAL_ID"),
                rs.getString("MEAL_NAME"),
                rs.getString("MEAL_TYPE"),
                menuDate != null ? menuDate.toLocalDate() : null,
                rs.getInt("RATING"),
                rs.getString("COMMENTS"),
                feedbackTs != null ? feedbackTs.toLocalDateTime() : null
        );
    };

    public FeedbackRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public Long save(Long userId, Long menuId, int rating, String comments) {
        String sql = """
                INSERT INTO FEEDBACK (USER_ID, MENU_ID, RATING, COMMENTS)
                VALUES (?, ?, ?, ?)
                """;
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, new String[]{"FEEDBACK_ID"});
            ps.setLong(1, userId);
            ps.setLong(2, menuId);
            ps.setInt(3, rating);
            ps.setString(4, comments != null && !comments.isBlank() ? comments.trim() : null);
            return ps;
        }, keyHolder);
        Number key = keyHolder.getKey();
        return key != null ? key.longValue() : null;
    }

    public Optional<FeedbackResponse> findById(Long feedbackId) {
        String sql = BASE_FEEDBACK_SELECT + " AND f.FEEDBACK_ID = ?";
        return jdbcTemplate.query(sql, FEEDBACK_ROW_MAPPER, feedbackId).stream().findFirst();
    }

    public List<FeedbackResponse> findByUserId(Long userId) {
        String sql = BASE_FEEDBACK_SELECT + " AND f.USER_ID = ? ORDER BY f.FEEDBACK_DATE DESC, f.FEEDBACK_ID DESC";
        return jdbcTemplate.query(sql, FEEDBACK_ROW_MAPPER, userId);
    }

    public List<FeedbackResponse> findAll(LocalDate date, String mealType, Integer maxRating, String search) {
        StringBuilder sql = new StringBuilder(BASE_FEEDBACK_SELECT);
        List<Object> params = new ArrayList<>();

        if (date != null) {
            sql.append(" AND m.MENU_DATE = ?");
            params.add(Date.valueOf(date));
        }
        if (mealType != null && !mealType.isBlank()) {
            sql.append(" AND m.MEAL_TYPE = ?");
            params.add(mealType.trim().toUpperCase());
        }
        if (maxRating != null) {
            sql.append(" AND f.RATING <= ?");
            params.add(maxRating);
        }
        if (search != null && !search.isBlank()) {
            String pattern = "%" + search.trim().toLowerCase() + "%";
            sql.append(" AND (LOWER(ml.MEAL_NAME) LIKE ? OR LOWER(u.FULL_NAME) LIKE ? OR LOWER(COALESCE(f.COMMENTS, '')) LIKE ?)");
            params.add(pattern);
            params.add(pattern);
            params.add(pattern);
        }

        sql.append(" ORDER BY f.FEEDBACK_DATE DESC, f.FEEDBACK_ID DESC");
        return jdbcTemplate.query(sql.toString(), FEEDBACK_ROW_MAPPER, params.toArray());
    }
}
