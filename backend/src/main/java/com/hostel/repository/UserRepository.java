package com.hostel.repository;

import com.hostel.model.User;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.PreparedStatement;
import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Repository
public class UserRepository {

    private final JdbcTemplate jdbcTemplate;

    private static final RowMapper<User> USER_ROW_MAPPER = (rs, rowNum) -> {
        Timestamp createdTs = rs.getTimestamp("CREATED_AT");
        return new User(
                rs.getLong("USER_ID"),
                rs.getString("FULL_NAME"),
                rs.getString("EMAIL"),
                rs.getString("PASSWORD_HASH"),
                rs.getString("ROLE"),
                rs.getInt("IS_ACTIVE") == 1,
                createdTs != null ? createdTs.toLocalDateTime() : null
        );
    };

    private static final RowMapper<User> PUBLIC_USER_ROW_MAPPER = (rs, rowNum) -> {
        Timestamp createdTs = rs.getTimestamp("CREATED_AT");
        return new User(
                rs.getLong("USER_ID"),
                rs.getString("FULL_NAME"),
                rs.getString("EMAIL"),
                null,
                rs.getString("ROLE"),
                rs.getInt("IS_ACTIVE") == 1,
                createdTs != null ? createdTs.toLocalDateTime() : null
        );
    };

    public UserRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public Optional<User> findByEmail(String email) {
        String sql = """
                SELECT USER_ID, FULL_NAME, EMAIL, PASSWORD_HASH, ROLE, IS_ACTIVE, CREATED_AT
                FROM USERS
                WHERE LOWER(EMAIL) = LOWER(?)
                """;
        List<User> results = jdbcTemplate.query(sql, USER_ROW_MAPPER, email);
        return results.stream().findFirst();
    }

    public Optional<User> findPublicById(Long userId) {
        String sql = """
                SELECT USER_ID, FULL_NAME, EMAIL, ROLE, IS_ACTIVE, CREATED_AT
                FROM USERS
                WHERE USER_ID = ?
                """;
        List<User> results = jdbcTemplate.query(sql, PUBLIC_USER_ROW_MAPPER, userId);
        return results.stream().findFirst();
    }

    public boolean existsByEmail(String email) {
        String sql = "SELECT COUNT(1) FROM USERS WHERE LOWER(EMAIL) = LOWER(?)";
        Integer count = jdbcTemplate.queryForObject(sql, Integer.class, email);
        return count != null && count > 0;
    }

    public Long save(User user) {
        String sql = """
                INSERT INTO USERS (FULL_NAME, EMAIL, PASSWORD_HASH, ROLE, IS_ACTIVE)
                VALUES (?, ?, ?, ?, ?)
                """;
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, new String[]{"USER_ID"});
            ps.setString(1, user.getFullName());
            ps.setString(2, user.getEmail());
            ps.setString(3, user.getPasswordHash());
            ps.setString(4, user.getRole());
            ps.setInt(5, user.isActive() ? 1 : 0);
            return ps;
        }, keyHolder);

        Number key = keyHolder.getKey();
        return key != null ? key.longValue() : null;
    }

    public List<User> findAllUsers(String search, String role) {
        StringBuilder sql = new StringBuilder("""
                SELECT USER_ID, FULL_NAME, EMAIL, ROLE, IS_ACTIVE, CREATED_AT
                FROM USERS
                WHERE 1 = 1
                """);
        List<Object> params = new ArrayList<>();

        if (role != null && !role.isBlank()) {
            sql.append(" AND ROLE = ?");
            params.add(role.trim().toUpperCase());
        }
        if (search != null && !search.isBlank()) {
            String pattern = "%" + search.trim().toLowerCase() + "%";
            sql.append(" AND (LOWER(FULL_NAME) LIKE ? OR LOWER(EMAIL) LIKE ?)");
            params.add(pattern);
            params.add(pattern);
        }

        sql.append(" ORDER BY CREATED_AT DESC, USER_ID DESC");
        return jdbcTemplate.query(sql.toString(), PUBLIC_USER_ROW_MAPPER, params.toArray());
    }
}
