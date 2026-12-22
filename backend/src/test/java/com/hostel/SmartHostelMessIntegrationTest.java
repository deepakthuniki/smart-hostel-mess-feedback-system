package com.hostel;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import javax.crypto.SecretKey;
import java.time.LocalDate;
import java.util.Date;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SmartHostelMessIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Value("${app.jwt.secret}")
    private String jwtSecret;

    private final JsonMapper jsonMapper = JsonMapper.builder().build();

    private Long adminId;
    private Long studentOneId;
    private Long studentTwoId;
    private String adminToken;
    private String studentOneToken;
    private String studentTwoToken;

    @BeforeEach
    void resetDatabase() throws Exception {
        jdbcTemplate.execute("DELETE FROM COMPLAINT_UPDATES");
        jdbcTemplate.execute("DELETE FROM COMPLAINTS");
        jdbcTemplate.execute("DELETE FROM FEEDBACK");
        jdbcTemplate.execute("DELETE FROM MENU");
        jdbcTemplate.execute("DELETE FROM MEALS");
        jdbcTemplate.execute("DELETE FROM USERS");

        String adminHash = passwordEncoder.encode("Admin@123");
        String studentHash = passwordEncoder.encode("Student@123");

        jdbcTemplate.update(
                "INSERT INTO USERS (FULL_NAME, EMAIL, PASSWORD_HASH, ROLE, IS_ACTIVE) VALUES (?, ?, ?, 'ADMIN', 1)",
                "Mess Admin", "admin@hostelmess.com", adminHash);
        jdbcTemplate.update(
                "INSERT INTO USERS (FULL_NAME, EMAIL, PASSWORD_HASH, ROLE, IS_ACTIVE) VALUES (?, ?, ?, 'STUDENT', 1)",
                "Aarav Sharma", "aarav@hostel.edu", studentHash);
        jdbcTemplate.update(
                "INSERT INTO USERS (FULL_NAME, EMAIL, PASSWORD_HASH, ROLE, IS_ACTIVE) VALUES (?, ?, ?, 'STUDENT', 1)",
                "Priya Nair", "priya@hostel.edu", studentHash);

        adminId = jdbcTemplate.queryForObject(
                "SELECT USER_ID FROM USERS WHERE EMAIL = 'admin@hostelmess.com'", Long.class);
        studentOneId = jdbcTemplate.queryForObject(
                "SELECT USER_ID FROM USERS WHERE EMAIL = 'aarav@hostel.edu'", Long.class);
        studentTwoId = jdbcTemplate.queryForObject(
                "SELECT USER_ID FROM USERS WHERE EMAIL = 'priya@hostel.edu'", Long.class);

        adminToken = loginAndExtractToken("admin@hostelmess.com", "Admin@123");
        studentOneToken = loginAndExtractToken("aarav@hostel.edu", "Student@123");
        studentTwoToken = loginAndExtractToken("priya@hostel.edu", "Student@123");
    }

    @Test
    void testRegistrationDuplicateAndValidation() throws Exception {
        // Valid registration forces STUDENT role and omits passwordHash
        String payload = """
                {
                  "fullName": "Rohan Verma",
                  "email": "Rohan.Verma@Hostel.edu",
                  "password": "Password@123",
                  "role": "ADMIN"
                }
                """;
        mockMvc.perform(post("/api/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.user.email").value("rohan.verma@hostel.edu"))
                .andExpect(jsonPath("$.user.role").value("STUDENT"))
                .andExpect(jsonPath("$.user.passwordHash").doesNotExist());

        // Duplicate registration (case-insensitive)
        mockMvc.perform(post("/api/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message", containsString("already exists")));

        // Invalid email and short password
        mockMvc.perform(post("/api/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName": "A", "email": "not-an-email", "password": "123"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.email").exists())
                .andExpect(jsonPath("$.errors.password").exists());
    }

    @Test
    void testLoginAndTokenSecurity() throws Exception {
        // Invalid credentials
        mockMvc.perform(post("/api/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email": "aarav@hostel.edu", "password": "WrongPassword"}
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Invalid email or password."));

        // Missing token -> 401
        mockMvc.perform(get("/api/menu/today"))
                .andExpect(status().isUnauthorized());

        // Invalid token -> 401
        mockMvc.perform(get("/api/menu/today")
                        .header("Authorization", "Bearer invalid.jwt.token"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message", containsString("Invalid authentication token")));

        // Expired token -> 401 with clear expiry message
        SecretKey key = Keys.hmacShaKeyFor(Decoders.BASE64.decode(jwtSecret));
        String expiredToken = Jwts.builder()
                .subject("aarav@hostel.edu")
                .issuedAt(new Date(System.currentTimeMillis() - 600_000))
                .expiration(new Date(System.currentTimeMillis() - 300_000))
                .signWith(key)
                .compact();

        mockMvc.perform(get("/api/menu/today")
                        .header("Authorization", "Bearer " + expiredToken))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message", containsString("expired")));
    }

    @Test
    void testRoleBasedAccessControl() throws Exception {
        // Student forbidden from admin endpoints
        mockMvc.perform(get("/api/users").header("Authorization", "Bearer " + studentOneToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/complaints").header("Authorization", "Bearer " + studentOneToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/feedback").header("Authorization", "Bearer " + studentOneToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/analytics/summary").header("Authorization", "Bearer " + studentOneToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(post("/api/menu")
                        .header("Authorization", "Bearer " + studentOneToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"mealName":"Idli","menuDate":"2026-12-22","mealType":"BREAKFAST"}
                                """))
                .andExpect(status().isForbidden());

        // Admin can list users without passwordHash
        mockMvc.perform(get("/api/users").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(3)))
                .andExpect(jsonPath("$[0].passwordHash").doesNotExist());

        // Student can view own profile
        mockMvc.perform(get("/api/users/me").header("Authorization", "Bearer " + studentOneToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("aarav@hostel.edu"))
                .andExpect(jsonPath("$.passwordHash").doesNotExist());
    }

    @Test
    void testMenuFeedbackComplaintsAndAnalyticsEndToEnd() throws Exception {
        String today = LocalDate.now().toString();
        String tomorrow = LocalDate.now().plusDays(1).toString();

        // 1. Admin creates today's breakfast menu
        MvcResult createMenuRes = mockMvc.perform(post("/api/menu")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "mealName": "Masala Dosa",
                                  "description": "Crispy dosa with hot sambar",
                                  "menuDate": "%s",
                                  "mealType": "BREAKFAST"
                                }
                                """.formatted(today)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.mealName").value("Masala Dosa"))
                .andReturn();
        Long menuId = jsonMapper.readTree(createMenuRes.getResponse().getContentAsString()).get("menuId").asLong();

        // Create second menu item with no feedback (so delete succeeds)
        MvcResult deletableMenuRes = mockMvc.perform(post("/api/menu")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "mealName": "Chole Bhature",
                                  "description": "Chickpea curry and bhature",
                                  "menuDate": "%s",
                                  "mealType": "LUNCH"
                                }
                                """.formatted(tomorrow)))
                .andExpect(status().isCreated())
                .andReturn();
        Long deletableMenuId = jsonMapper.readTree(deletableMenuRes.getResponse().getContentAsString()).get("menuId").asLong();

        // Duplicate menu entry -> 409
        mockMvc.perform(post("/api/menu")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"mealName": "Masala Dosa", "menuDate": "%s", "mealType": "BREAKFAST"}
                                """.formatted(today)))
                .andExpect(status().isConflict());

        // Student retrieves today's menu
        mockMvc.perform(get("/api/menu/today").header("Authorization", "Bearer " + studentOneToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].mealName").value("Masala Dosa"));

        // Admin updates menu entry
        mockMvc.perform(put("/api/menu/" + deletableMenuId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "mealName": "Chole Bhature",
                                  "description": "Updated description",
                                  "menuDate": "%s",
                                  "mealType": "DINNER"
                                }
                                """.formatted(tomorrow)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.mealType").value("DINNER"));

        // 2. Students submit feedback (one low rating) — spoofed userId ignored
        mockMvc.perform(post("/api/feedback")
                        .header("Authorization", "Bearer " + studentOneToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"userId": %d, "menuId": %d, "rating": 2, "comments": "Dosa was cold"}
                                """.formatted(studentTwoId, menuId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.userId").value(studentOneId))
                .andExpect(jsonPath("$.rating").value(2));

        mockMvc.perform(post("/api/feedback")
                        .header("Authorization", "Bearer " + studentTwoToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"menuId": %d, "rating": 3, "comments": "Chutney was good"}
                                """.formatted(menuId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.userId").value(studentTwoId));

        // Invalid rating -> 400
        mockMvc.perform(post("/api/feedback")
                        .header("Authorization", "Bearer " + studentOneToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"menuId": %d, "rating": 6}
                                """.formatted(menuId)))
                .andExpect(status().isBadRequest());

        // Student sees only own feedback
        mockMvc.perform(get("/api/feedback/my").header("Authorization", "Bearer " + studentOneToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].userId").value(studentOneId));

        // Cannot delete menu that has feedback -> 409
        mockMvc.perform(delete("/api/menu/" + menuId).header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isConflict());

        // Can delete menu without feedback -> 200
        mockMvc.perform(delete("/api/menu/" + deletableMenuId).header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());

        // 3. Complaint submission & ownership
        MvcResult c1Res = mockMvc.perform(post("/api/complaints")
                        .header("Authorization", "Bearer " + studentOneToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "userId": %d,
                                  "title": "Cold food served at dinner",
                                  "description": "Food warmers were turned off too early in the mess hall."
                                }
                                """.formatted(studentTwoId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.userId").value(studentOneId))
                .andExpect(jsonPath("$.status").value("OPEN"))
                .andReturn();
        Long complaintId = jsonMapper.readTree(c1Res.getResponse().getContentAsString()).get("complaintId").asLong();

        mockMvc.perform(post("/api/complaints")
                        .header("Authorization", "Bearer " + studentTwoToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Unclean dining tables",
                                  "description": "Hygiene issue noticed on Block B dining tables during lunch."
                                }
                                """))
                .andExpect(status().isCreated());

        // Student One cannot read another student's complaint history -> 403
        Long studentTwoComplaintId = jdbcTemplate.queryForObject(
                "SELECT COMPLAINT_ID FROM COMPLAINTS WHERE USER_ID = ?", Long.class, studentTwoId);
        mockMvc.perform(get("/api/complaints/" + studentTwoComplaintId + "/history")
                        .header("Authorization", "Bearer " + studentOneToken))
                .andExpect(status().isForbidden());

        // Admin updates Student One's complaint status (uses authenticated adminId)
        mockMvc.perform(post("/api/complaints/update-status")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "complaintId": %d,
                                  "status": "IN_PROGRESS",
                                  "message": "Kitchen team notified to keep warmers running."
                                }
                                """.formatted(complaintId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.adminId").value(adminId))
                .andExpect(jsonPath("$.status").value("IN_PROGRESS"));

        // Student One can read own complaint history
        mockMvc.perform(get("/api/complaints/" + complaintId + "/history")
                        .header("Authorization", "Bearer " + studentOneToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].adminId").value(adminId));

        // Admin views specific student's complaints
        mockMvc.perform(get("/api/complaints/admin/students/" + studentOneId + "/complaints")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].status").value("IN_PROGRESS"));

        // 4. Analytics verification (real DB aggregation)
        mockMvc.perform(get("/api/analytics/summary").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalStudents").value(2))
                .andExpect(jsonPath("$.totalFeedback").value(2))
                .andExpect(jsonPath("$.totalComplaints").value(2))
                .andExpect(jsonPath("$.openComplaints").value(1))
                .andExpect(jsonPath("$.inProgressComplaints").value(1))
                .andExpect(jsonPath("$.resolvedComplaints").value(0))
                .andExpect(jsonPath("$.averageFoodRating").value(2.5));

        mockMvc.perform(get("/api/analytics/meal-ratings").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].mealName").value("Masala Dosa"))
                .andExpect(jsonPath("$[0].averageRating").value(2.5))
                .andExpect(jsonPath("$[0].lowRated").value(true));

        mockMvc.perform(get("/api/analytics/weekly-feedback").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(7)))
                .andExpect(jsonPath("$[6].feedbackCount").value(2));

        mockMvc.perform(get("/api/analytics/complaint-status").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(3)));

        mockMvc.perform(get("/api/complaints/analytics/recurring").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));
    }

    private String loginAndExtractToken(String email, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email": "%s", "password": "%s"}
                                """.formatted(email, password)))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode node = jsonMapper.readTree(result.getResponse().getContentAsString());
        assertNotNull(node.get("token"));
        assertNull(node.get("passwordHash"));
        return node.get("token").asString();
    }
}
