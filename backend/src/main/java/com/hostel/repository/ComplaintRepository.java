package com.hostel.repository;

import com.hostel.model.ComplaintResponse;
import com.hostel.model.ComplaintUpdateResponse;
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
public class ComplaintRepository {

    private final JdbcTemplate jdbcTemplate;

    private static final String BASE_COMPLAINT_SELECT = """
            SELECT
                c.COMPLAINT_ID,
                c.USER_ID,
                u.FULL_NAME AS STUDENT_NAME,
                u.EMAIL AS STUDENT_EMAIL,
                c.TITLE,
                c.DESCRIPTION,
                c.STATUS,
                c.COMPLAINT_DATE,
                (SELECT COUNT(1) FROM COMPLAINT_UPDATES cu WHERE cu.COMPLAINT_ID = c.COMPLAINT_ID) AS UPDATE_COUNT
            FROM COMPLAINTS c
            JOIN USERS u ON c.USER_ID = u.USER_ID
            WHERE 1 = 1
            """;

    private static final RowMapper<ComplaintResponse> COMPLAINT_ROW_MAPPER = (rs, rowNum) -> {
        Timestamp complaintTs = rs.getTimestamp("COMPLAINT_DATE");
        return new ComplaintResponse(
                rs.getLong("COMPLAINT_ID"),
                rs.getLong("USER_ID"),
                rs.getString("STUDENT_NAME"),
                rs.getString("STUDENT_EMAIL"),
                rs.getString("TITLE"),
                rs.getString("DESCRIPTION"),
                rs.getString("STATUS"),
                complaintTs != null ? complaintTs.toLocalDateTime() : null,
                rs.getInt("UPDATE_COUNT")
        );
    };

    private static final RowMapper<ComplaintUpdateResponse> UPDATE_ROW_MAPPER = (rs, rowNum) -> {
        Timestamp updatedTs = rs.getTimestamp("UPDATED_AT");
        return new ComplaintUpdateResponse(
                rs.getLong("UPDATE_ID"),
                rs.getLong("COMPLAINT_ID"),
                rs.getLong("ADMIN_ID"),
                rs.getString("ADMIN_NAME"),
                rs.getString("STATUS"),
                rs.getString("MESSAGE"),
                updatedTs != null ? updatedTs.toLocalDateTime() : null
        );
    };

    public ComplaintRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public Long save(Long userId, String title, String description, String status) {
        String sql = """
                INSERT INTO COMPLAINTS (USER_ID, TITLE, DESCRIPTION, STATUS)
                VALUES (?, ?, ?, ?)
                """;
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, new String[]{"COMPLAINT_ID"});
            ps.setLong(1, userId);
            ps.setString(2, title.trim());
            ps.setString(3, description.trim());
            ps.setString(4, status);
            return ps;
        }, keyHolder);
        Number key = keyHolder.getKey();
        return key != null ? key.longValue() : null;
    }

    public Optional<ComplaintResponse> findById(Long complaintId) {
        String sql = BASE_COMPLAINT_SELECT + " AND c.COMPLAINT_ID = ?";
        return jdbcTemplate.query(sql, COMPLAINT_ROW_MAPPER, complaintId).stream().findFirst();
    }

    public List<ComplaintResponse> findByUserId(Long userId) {
        String sql = BASE_COMPLAINT_SELECT + " AND c.USER_ID = ? ORDER BY c.COMPLAINT_DATE DESC, c.COMPLAINT_ID DESC";
        return jdbcTemplate.query(sql, COMPLAINT_ROW_MAPPER, userId);
    }

    public List<ComplaintResponse> findAll(String status, String search) {
        StringBuilder sql = new StringBuilder(BASE_COMPLAINT_SELECT);
        List<Object> params = new ArrayList<>();

        if (status != null && !status.isBlank()) {
            sql.append(" AND c.STATUS = ?");
            params.add(status.trim().toUpperCase());
        }
        if (search != null && !search.isBlank()) {
            String pattern = "%" + search.trim().toLowerCase() + "%";
            sql.append(" AND (LOWER(c.TITLE) LIKE ? OR LOWER(c.DESCRIPTION) LIKE ? OR LOWER(u.FULL_NAME) LIKE ? OR LOWER(u.EMAIL) LIKE ?)");
            params.add(pattern);
            params.add(pattern);
            params.add(pattern);
            params.add(pattern);
        }

        sql.append(" ORDER BY c.COMPLAINT_DATE DESC, c.COMPLAINT_ID DESC");
        return jdbcTemplate.query(sql.toString(), COMPLAINT_ROW_MAPPER, params.toArray());
    }

    public int updateStatus(Long complaintId, String status) {
        String sql = "UPDATE COMPLAINTS SET STATUS = ? WHERE COMPLAINT_ID = ?";
        return jdbcTemplate.update(sql, status, complaintId);
    }

    public Long saveUpdate(Long complaintId, Long adminId, String status, String message) {
        String sql = """
                INSERT INTO COMPLAINT_UPDATES (COMPLAINT_ID, ADMIN_ID, STATUS, MESSAGE)
                VALUES (?, ?, ?, ?)
                """;
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, new String[]{"UPDATE_ID"});
            ps.setLong(1, complaintId);
            ps.setLong(2, adminId);
            ps.setString(3, status);
            ps.setString(4, message.trim());
            return ps;
        }, keyHolder);
        Number key = keyHolder.getKey();
        return key != null ? key.longValue() : null;
    }

    public Optional<ComplaintUpdateResponse> findUpdateById(Long updateId) {
        String sql = """
                SELECT
                    cu.UPDATE_ID,
                    cu.COMPLAINT_ID,
                    cu.ADMIN_ID,
                    u.FULL_NAME AS ADMIN_NAME,
                    cu.STATUS,
                    cu.MESSAGE,
                    cu.UPDATED_AT
                FROM COMPLAINT_UPDATES cu
                JOIN USERS u ON cu.ADMIN_ID = u.USER_ID
                WHERE cu.UPDATE_ID = ?
                """;
        return jdbcTemplate.query(sql, UPDATE_ROW_MAPPER, updateId).stream().findFirst();
    }

    public List<ComplaintUpdateResponse> findHistoryByComplaintId(Long complaintId) {
        String sql = """
                SELECT
                    cu.UPDATE_ID,
                    cu.COMPLAINT_ID,
                    cu.ADMIN_ID,
                    u.FULL_NAME AS ADMIN_NAME,
                    cu.STATUS,
                    cu.MESSAGE,
                    cu.UPDATED_AT
                FROM COMPLAINT_UPDATES cu
                JOIN USERS u ON cu.ADMIN_ID = u.USER_ID
                WHERE cu.COMPLAINT_ID = ?
                ORDER BY cu.UPDATED_AT ASC, cu.UPDATE_ID ASC
                """;
        return jdbcTemplate.query(sql, UPDATE_ROW_MAPPER, complaintId);
    }
}
