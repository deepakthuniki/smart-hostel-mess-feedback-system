package com.hostel.repository;

import com.hostel.model.MealResponse;
import com.hostel.model.MenuResponse;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.Date;
import java.sql.PreparedStatement;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Repository
public class MenuRepository {

    private final JdbcTemplate jdbcTemplate;

    private static final RowMapper<MealResponse> MEAL_ROW_MAPPER = (rs, rowNum) ->
            new MealResponse(
                    rs.getLong("MEAL_ID"),
                    rs.getString("MEAL_NAME"),
                    rs.getString("DESCRIPTION")
            );

    private static final RowMapper<MenuResponse> MENU_ROW_MAPPER = (rs, rowNum) -> {
        Date menuDate = rs.getDate("MENU_DATE");
        Object avgObj = rs.getObject("AVG_RATING");
        Double avgRating = avgObj != null ? rs.getDouble("AVG_RATING") : null;
        return new MenuResponse(
                rs.getLong("MENU_ID"),
                rs.getLong("MEAL_ID"),
                rs.getString("MEAL_NAME"),
                rs.getString("DESCRIPTION"),
                menuDate != null ? menuDate.toLocalDate() : null,
                rs.getString("MEAL_TYPE"),
                avgRating,
                rs.getLong("FEEDBACK_COUNT")
        );
    };

    private static final String BASE_MENU_SELECT = """
            SELECT
                m.MENU_ID,
                m.MEAL_ID,
                ml.MEAL_NAME,
                ml.DESCRIPTION,
                m.MENU_DATE,
                m.MEAL_TYPE,
                ROUND(AVG(f.RATING), 2) AS AVG_RATING,
                COUNT(f.FEEDBACK_ID) AS FEEDBACK_COUNT
            FROM MENU m
            JOIN MEALS ml ON m.MEAL_ID = ml.MEAL_ID
            LEFT JOIN FEEDBACK f ON m.MENU_ID = f.MENU_ID
            WHERE 1 = 1
            """;

    private static final String MENU_GROUP_ORDER = """
            GROUP BY m.MENU_ID, m.MEAL_ID, ml.MEAL_NAME, ml.DESCRIPTION, m.MENU_DATE, m.MEAL_TYPE
            ORDER BY
                m.MENU_DATE ASC,
                CASE m.MEAL_TYPE
                    WHEN 'BREAKFAST' THEN 1
                    WHEN 'LUNCH' THEN 2
                    WHEN 'DINNER' THEN 3
                    ELSE 4
                END ASC,
                ml.MEAL_NAME ASC
            """;

    public MenuRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<MealResponse> findAllMeals() {
        String sql = "SELECT MEAL_ID, MEAL_NAME, DESCRIPTION FROM MEALS ORDER BY MEAL_NAME ASC";
        return jdbcTemplate.query(sql, MEAL_ROW_MAPPER);
    }

    public Optional<MealResponse> findMealById(Long mealId) {
        String sql = "SELECT MEAL_ID, MEAL_NAME, DESCRIPTION FROM MEALS WHERE MEAL_ID = ?";
        return jdbcTemplate.query(sql, MEAL_ROW_MAPPER, mealId).stream().findFirst();
    }

    public Optional<MealResponse> findMealByNameIgnoreCase(String mealName) {
        String sql = "SELECT MEAL_ID, MEAL_NAME, DESCRIPTION FROM MEALS WHERE LOWER(MEAL_NAME) = LOWER(?)";
        return jdbcTemplate.query(sql, MEAL_ROW_MAPPER, mealName.trim()).stream().findFirst();
    }

    public Long createMeal(String mealName, String description) {
        String sql = "INSERT INTO MEALS (MEAL_NAME, DESCRIPTION) VALUES (?, ?)";
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, new String[]{"MEAL_ID"});
            ps.setString(1, mealName.trim());
            ps.setString(2, description != null && !description.isBlank() ? description.trim() : null);
            return ps;
        }, keyHolder);
        Number key = keyHolder.getKey();
        return key != null ? key.longValue() : null;
    }

    public int updateMealDescription(Long mealId, String description) {
        String sql = "UPDATE MEALS SET DESCRIPTION = ? WHERE MEAL_ID = ?";
        return jdbcTemplate.update(sql,
                description != null && !description.isBlank() ? description.trim() : null,
                mealId);
    }

    public List<MenuResponse> findMenus(LocalDate date, String mealType,
                                        LocalDate startDate, LocalDate endDate, Boolean upcoming) {
        StringBuilder sql = new StringBuilder(BASE_MENU_SELECT);
        List<Object> params = new ArrayList<>();

        if (date != null) {
            sql.append(" AND m.MENU_DATE = ?");
            params.add(Date.valueOf(date));
        }
        if (mealType != null && !mealType.isBlank()) {
            sql.append(" AND m.MEAL_TYPE = ?");
            params.add(mealType.trim().toUpperCase());
        }
        if (startDate != null) {
            sql.append(" AND m.MENU_DATE >= ?");
            params.add(Date.valueOf(startDate));
        }
        if (endDate != null) {
            sql.append(" AND m.MENU_DATE <= ?");
            params.add(Date.valueOf(endDate));
        }
        if (Boolean.TRUE.equals(upcoming)) {
            sql.append(" AND m.MENU_DATE >= ?");
            params.add(Date.valueOf(LocalDate.now()));
        }

        sql.append(" ").append(MENU_GROUP_ORDER);
        return jdbcTemplate.query(sql.toString(), MENU_ROW_MAPPER, params.toArray());
    }

    public List<MenuResponse> findMenuByDate(LocalDate date) {
        return findMenus(date, null, null, null, false);
    }

    public Optional<MenuResponse> findById(Long menuId) {
        String sql = BASE_MENU_SELECT + " AND m.MENU_ID = ? " + MENU_GROUP_ORDER;
        return jdbcTemplate.query(sql, MENU_ROW_MAPPER, menuId).stream().findFirst();
    }

    public boolean existsDuplicateEntry(LocalDate menuDate, String mealType, Long mealId, Long excludeMenuId) {
        StringBuilder sql = new StringBuilder("""
                SELECT COUNT(1)
                FROM MENU
                WHERE MENU_DATE = ? AND MEAL_TYPE = ? AND MEAL_ID = ?
                """);
        List<Object> params = new ArrayList<>();
        params.add(Date.valueOf(menuDate));
        params.add(mealType.trim().toUpperCase());
        params.add(mealId);
        if (excludeMenuId != null) {
            sql.append(" AND MENU_ID <> ?");
            params.add(excludeMenuId);
        }
        Integer count = jdbcTemplate.queryForObject(sql.toString(), Integer.class, params.toArray());
        return count != null && count > 0;
    }

    public long countFeedbackForMenu(Long menuId) {
        String sql = "SELECT COUNT(1) FROM FEEDBACK WHERE MENU_ID = ?";
        Long count = jdbcTemplate.queryForObject(sql, Long.class, menuId);
        return count != null ? count : 0L;
    }

    public Long save(Long mealId, LocalDate menuDate, String mealType) {
        String sql = "INSERT INTO MENU (MEAL_ID, MENU_DATE, MEAL_TYPE) VALUES (?, ?, ?)";
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, new String[]{"MENU_ID"});
            ps.setLong(1, mealId);
            ps.setDate(2, Date.valueOf(menuDate));
            ps.setString(3, mealType.trim().toUpperCase());
            return ps;
        }, keyHolder);
        Number key = keyHolder.getKey();
        return key != null ? key.longValue() : null;
    }

    public int update(Long menuId, Long mealId, LocalDate menuDate, String mealType) {
        String sql = "UPDATE MENU SET MEAL_ID = ?, MENU_DATE = ?, MEAL_TYPE = ? WHERE MENU_ID = ?";
        return jdbcTemplate.update(sql, mealId, Date.valueOf(menuDate), mealType.trim().toUpperCase(), menuId);
    }

    public int deleteById(Long menuId) {
        String sql = "DELETE FROM MENU WHERE MENU_ID = ?";
        return jdbcTemplate.update(sql, menuId);
    }
}
