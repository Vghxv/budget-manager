package cz.cvut.fit.expensetracker.dto;

import cz.cvut.fit.expensetracker.entity.Tag;
import cz.cvut.fit.expensetracker.entity.Transaction;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class DtoTest {

    private static Validator validator;

    @BeforeAll
    static void setUp() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
    }

    // RegisterRequest Tests
    @Test
    void testRegisterRequest_GettersAndSetters() {
        RegisterRequest request = new RegisterRequest();
        request.setUsername("testuser");
        request.setEmail("test@example.com");
        request.setPassword("password123");

        assertEquals("testuser", request.getUsername());
        assertEquals("test@example.com", request.getEmail());
        assertEquals("password123", request.getPassword());
    }

    @Test
    void testRegisterRequest_EqualsAndHashCode() {
        RegisterRequest request1 = new RegisterRequest();
        request1.setUsername("testuser");
        request1.setEmail("test@example.com");
        request1.setPassword("password123");

        RegisterRequest request2 = new RegisterRequest();
        request2.setUsername("testuser");
        request2.setEmail("test@example.com");
        request2.setPassword("password123");

        RegisterRequest request3 = new RegisterRequest();
        request3.setUsername("different");
        request3.setEmail("test@example.com");
        request3.setPassword("password123");

        assertEquals(request1, request2);
        assertEquals(request1.hashCode(), request2.hashCode());
        assertNotEquals(request1, request3);
    }

    @Test
    void testRegisterRequest_ToString() {
        RegisterRequest request = new RegisterRequest();
        request.setUsername("testuser");
        request.setEmail("test@example.com");
        request.setPassword("password123");

        String toString = request.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("testuser"));
        assertTrue(toString.contains("test@example.com"));
    }

    @Test
    void testRegisterRequest_Validation() {
        RegisterRequest request = new RegisterRequest();
        Set<ConstraintViolation<RegisterRequest>> violations = validator.validate(request);
        assertFalse(violations.isEmpty());

        request.setUsername("ab"); // Too short
        request.setEmail("invalid-email");
        request.setPassword("12345"); // Too short
        violations = validator.validate(request);
        assertFalse(violations.isEmpty());
    }

    // LoginRequest Tests
    @Test
    void testLoginRequest_GettersAndSetters() {
        LoginRequest request = new LoginRequest();
        request.setUsername("testuser");
        request.setPassword("password123");

        assertEquals("testuser", request.getUsername());
        assertEquals("password123", request.getPassword());
    }

    @Test
    void testLoginRequest_EqualsAndHashCode() {
        LoginRequest request1 = new LoginRequest();
        request1.setUsername("testuser");
        request1.setPassword("password123");

        LoginRequest request2 = new LoginRequest();
        request2.setUsername("testuser");
        request2.setPassword("password123");

        LoginRequest request3 = new LoginRequest();
        request3.setUsername("different");
        request3.setPassword("password123");

        assertEquals(request1, request2);
        assertEquals(request1.hashCode(), request2.hashCode());
        assertNotEquals(request1, request3);
    }

    @Test
    void testLoginRequest_ToString() {
        LoginRequest request = new LoginRequest();
        request.setUsername("testuser");
        request.setPassword("password123");

        String toString = request.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("testuser"));
    }

    @Test
    void testLoginRequest_Validation() {
        LoginRequest request = new LoginRequest();
        Set<ConstraintViolation<LoginRequest>> violations = validator.validate(request);
        assertFalse(violations.isEmpty());
    }

    // TransactionRequest Tests
    @Test
    void testTransactionRequest_GettersAndSetters() {
        TransactionRequest request = new TransactionRequest();
        request.setSourceId(1L);
        request.setTagIds(List.of(1L, 2L));
        request.setAmount(new BigDecimal("100.50"));
        request.setTitle("Test Transaction");
        request.setDescription("Test Description");
        request.setDate(LocalDate.now());
        request.setType(Transaction.TransactionType.EXPENSE);

        assertEquals(1L, request.getSourceId());
        assertEquals(2, request.getTagIds().size());
        assertEquals(new BigDecimal("100.50"), request.getAmount());
        assertEquals("Test Transaction", request.getTitle());
        assertEquals("Test Description", request.getDescription());
        assertEquals(LocalDate.now(), request.getDate());
        assertEquals(Transaction.TransactionType.EXPENSE, request.getType());
    }

    @Test
    void testTransactionRequest_EqualsAndHashCode() {
        TransactionRequest request1 = new TransactionRequest();
        request1.setSourceId(1L);
        request1.setTagIds(List.of(1L, 2L));
        request1.setAmount(new BigDecimal("100.50"));
        request1.setTitle("Test");
        request1.setDate(LocalDate.of(2024, 1, 1));
        request1.setType(Transaction.TransactionType.EXPENSE);

        TransactionRequest request2 = new TransactionRequest();
        request2.setSourceId(1L);
        request2.setTagIds(List.of(1L, 2L));
        request2.setAmount(new BigDecimal("100.50"));
        request2.setTitle("Test");
        request2.setDate(LocalDate.of(2024, 1, 1));
        request2.setType(Transaction.TransactionType.EXPENSE);

        assertEquals(request1, request2);
        assertEquals(request1.hashCode(), request2.hashCode());
    }

    @Test
    void testTransactionRequest_ToString() {
        TransactionRequest request = new TransactionRequest();
        request.setTitle("Test Transaction");
        request.setAmount(new BigDecimal("100.50"));

        String toString = request.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("Test Transaction"));
    }

    @Test
    void testTransactionRequest_Validation() {
        TransactionRequest request = new TransactionRequest();
        Set<ConstraintViolation<TransactionRequest>> violations = validator.validate(request);
        assertFalse(violations.isEmpty());

        request.setAmount(new BigDecimal("-10")); // Negative
        violations = validator.validate(request);
        assertFalse(violations.isEmpty());
    }

    // TransactionUpdateRequest Tests
    @Test
    void testTransactionUpdateRequest_GettersAndSetters() {
        TransactionUpdateRequest request = new TransactionUpdateRequest();
        request.setSourceId(1L);
        request.setTagIds(List.of(1L, 2L));
        request.setAmount(new BigDecimal("100.50"));
        request.setTitle("Updated Title");
        request.setDescription("Updated Description");
        request.setDate(LocalDate.now());

        assertEquals(1L, request.getSourceId());
        assertEquals(2, request.getTagIds().size());
        assertEquals(new BigDecimal("100.50"), request.getAmount());
        assertEquals("Updated Title", request.getTitle());
        assertEquals("Updated Description", request.getDescription());
        assertEquals(LocalDate.now(), request.getDate());
    }

    @Test
    void testTransactionUpdateRequest_EqualsAndHashCode() {
        TransactionUpdateRequest request1 = new TransactionUpdateRequest();
        request1.setAmount(new BigDecimal("100.50"));
        request1.setTitle("Test");

        TransactionUpdateRequest request2 = new TransactionUpdateRequest();
        request2.setAmount(new BigDecimal("100.50"));
        request2.setTitle("Test");

        assertEquals(request1, request2);
        assertEquals(request1.hashCode(), request2.hashCode());
    }

    @Test
    void testTransactionUpdateRequest_ToString() {
        TransactionUpdateRequest request = new TransactionUpdateRequest();
        request.setTitle("Updated Title");

        String toString = request.toString();
        assertNotNull(toString);
    }

    @Test
    void testTransactionUpdateRequest_Validation() {
        TransactionUpdateRequest request = new TransactionUpdateRequest();
        request.setAmount(new BigDecimal("-10")); // Negative
        Set<ConstraintViolation<TransactionUpdateRequest>> violations = validator.validate(request);
        assertFalse(violations.isEmpty());
    }

    // TransactionResponse Tests
    @Test
    void testTransactionResponse_Constructor() {
        List<Long> tagIds = List.of(1L, 2L);
        TransactionResponse response = new TransactionResponse(
                1L, 2L, tagIds, 3L, new BigDecimal("100.50"),
                "Test", "Description", LocalDate.now(), Transaction.TransactionType.EXPENSE
        );

        assertEquals(1L, response.getId());
        assertEquals(2L, response.getUserId());
        assertEquals(2, response.getTagIds().size());
        assertEquals(3L, response.getSourceId());
        assertEquals(new BigDecimal("100.50"), response.getAmount());
        assertEquals("Test", response.getTitle());
        assertEquals("Description", response.getDescription());
        assertEquals(Transaction.TransactionType.EXPENSE, response.getType());
    }

    @Test
    void testTransactionResponse_GettersAndSetters() {
        TransactionResponse response = new TransactionResponse(
                1L, 2L, List.of(1L, 2L), 3L, new BigDecimal("100.50"),
                "Test", "Description", LocalDate.now(), Transaction.TransactionType.INCOME
        );
        response.setType(Transaction.TransactionType.EXPENSE);

        assertEquals(1L, response.getId());
        assertEquals(2L, response.getUserId());
        assertEquals(Transaction.TransactionType.EXPENSE, response.getType());
    }

    @Test
    void testTransactionResponse_EqualsAndHashCode() {
        List<Long> tagIds = List.of(1L, 2L);
        TransactionResponse response1 = new TransactionResponse(
                1L, 2L, tagIds, 3L, new BigDecimal("100.50"),
                "Test", "Description", LocalDate.of(2024, 1, 1), Transaction.TransactionType.EXPENSE
        );

        TransactionResponse response2 = new TransactionResponse(
                1L, 2L, tagIds, 3L, new BigDecimal("100.50"),
                "Test", "Description", LocalDate.of(2024, 1, 1), Transaction.TransactionType.EXPENSE
        );

        assertEquals(response1, response2);
        assertEquals(response1.hashCode(), response2.hashCode());
    }

    @Test
    void testTransactionResponse_ToString() {
        TransactionResponse response = new TransactionResponse(
                1L, 2L, List.of(1L), 3L, new BigDecimal("100.50"),
                "Test", "Description", LocalDate.now(), Transaction.TransactionType.EXPENSE
        );

        String toString = response.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("Test"));
    }

    // UserResponse Tests
    @Test
    void testUserResponse_Constructor() {
        LocalDateTime createdAt = LocalDateTime.now();
        UserResponse response = new UserResponse(1L, "testuser", "test@example.com", createdAt, 1);

        assertEquals(1L, response.getId());
        assertEquals("testuser", response.getUsername());
        assertEquals("test@example.com", response.getEmail());
        assertEquals(createdAt, response.getCreatedAt());
        assertEquals(1, response.getRole());
    }

    @Test
    void testUserResponse_GettersAndSetters() {
        LocalDateTime createdAt = LocalDateTime.now();
        UserResponse response = new UserResponse(1L, "testuser", "test@example.com", createdAt, 1);
        response.setUsername("updateduser");
        response.setEmail("updated@example.com");

        assertEquals(1L, response.getId());
        assertEquals("updateduser", response.getUsername());
        assertEquals("updated@example.com", response.getEmail());
        assertEquals(createdAt, response.getCreatedAt());
        assertEquals(1, response.getRole());
    }

    @Test
    void testUserResponse_EqualsAndHashCode() {
        LocalDateTime createdAt = LocalDateTime.now();
        UserResponse response1 = new UserResponse(1L, "testuser", "test@example.com", createdAt, 1);
        UserResponse response2 = new UserResponse(1L, "testuser", "test@example.com", createdAt, 1);
        UserResponse response3 = new UserResponse(2L, "different", "different@example.com", createdAt, 1);

        assertEquals(response1, response2);
        assertEquals(response1.hashCode(), response2.hashCode());
        assertNotEquals(response1, response3);
    }

    @Test
    void testUserResponse_ToString() {
        UserResponse response = new UserResponse(1L, "testuser", "test@example.com", LocalDateTime.now(), 1);
        String toString = response.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("testuser"));
    }

    // UpdateUserRequest Tests
    @Test
    void testUpdateUserRequest_GettersAndSetters() {
        UpdateUserRequest request = new UpdateUserRequest();
        request.setUsername("updateduser");
        request.setEmail("updated@example.com");

        assertEquals("updateduser", request.getUsername());
        assertEquals("updated@example.com", request.getEmail());
    }

    @Test
    void testUpdateUserRequest_EqualsAndHashCode() {
        UpdateUserRequest request1 = new UpdateUserRequest();
        request1.setUsername("testuser");
        request1.setEmail("test@example.com");

        UpdateUserRequest request2 = new UpdateUserRequest();
        request2.setUsername("testuser");
        request2.setEmail("test@example.com");

        assertEquals(request1, request2);
        assertEquals(request1.hashCode(), request2.hashCode());
    }

    @Test
    void testUpdateUserRequest_ToString() {
        UpdateUserRequest request = new UpdateUserRequest();
        request.setUsername("testuser");
        request.setEmail("test@example.com");

        String toString = request.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("testuser"));
    }

    @Test
    void testUpdateUserRequest_Validation() {
        UpdateUserRequest request = new UpdateUserRequest();
        Set<ConstraintViolation<UpdateUserRequest>> violations = validator.validate(request);
        assertFalse(violations.isEmpty());
    }

    // SourceRequest Tests
    @Test
    void testSourceRequest_GettersAndSetters() {
        SourceRequest request = new SourceRequest();
        request.setName("Test Source");
        request.setIcon("icon-name");
        request.setColor("#FF0000");

        assertEquals("Test Source", request.getName());
        assertEquals("icon-name", request.getIcon());
        assertEquals("#FF0000", request.getColor());
    }

    @Test
    void testSourceRequest_EqualsAndHashCode() {
        SourceRequest request1 = new SourceRequest();
        request1.setName("Test Source");
        request1.setIcon("icon");
        request1.setColor("#FF0000");

        SourceRequest request2 = new SourceRequest();
        request2.setName("Test Source");
        request2.setIcon("icon");
        request2.setColor("#FF0000");

        assertEquals(request1, request2);
        assertEquals(request1.hashCode(), request2.hashCode());
    }

    @Test
    void testSourceRequest_ToString() {
        SourceRequest request = new SourceRequest();
        request.setName("Test Source");
        String toString = request.toString();
        assertNotNull(toString);
    }

    @Test
    void testSourceRequest_Validation() {
        SourceRequest request = new SourceRequest();
        Set<ConstraintViolation<SourceRequest>> violations = validator.validate(request);
        assertFalse(violations.isEmpty());
    }

    // SourceResponse Tests
    @Test
    void testSourceResponse_Constructor() {
        LocalDateTime createdAt = LocalDateTime.now();
        SourceResponse response = new SourceResponse(1L, 2L, "Test Source", "icon", "#FF0000", createdAt);

        assertEquals(1L, response.getId());
        assertEquals(2L, response.getUserId());
        assertEquals("Test Source", response.getName());
        assertEquals("icon", response.getIcon());
        assertEquals("#FF0000", response.getColor());
        assertEquals(createdAt, response.getCreatedAt());
    }

    @Test
    void testSourceResponse_GettersAndSetters() {
        LocalDateTime createdAt = LocalDateTime.now();
        SourceResponse response = new SourceResponse(1L, 2L, "Test Source", "icon", "#FF0000", createdAt);
        response.setName("Updated Source");
        response.setColor("#00FF00");

        assertEquals(1L, response.getId());
        assertEquals("Updated Source", response.getName());
        assertEquals("#00FF00", response.getColor());
    }

    @Test
    void testSourceResponse_EqualsAndHashCode() {
        LocalDateTime createdAt = LocalDateTime.now();
        SourceResponse response1 = new SourceResponse(1L, 2L, "Test", "icon", "#FF0000", createdAt);
        SourceResponse response2 = new SourceResponse(1L, 2L, "Test", "icon", "#FF0000", createdAt);

        assertEquals(response1, response2);
        assertEquals(response1.hashCode(), response2.hashCode());
    }

    @Test
    void testSourceResponse_ToString() {
        SourceResponse response = new SourceResponse(1L, 2L, "Test Source", "icon", "#FF0000", LocalDateTime.now());
        String toString = response.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("Test Source"));
    }

    // TagRequest Tests
    @Test
    void testTagRequest_GettersAndSetters() {
        TagRequest request = new TagRequest();
        request.setName("Test Tag");
        request.setType(Tag.TagType.EXPENSE);
        request.setColor("#FF0000");
        request.setIcon("icon-name");

        assertEquals("Test Tag", request.getName());
        assertEquals(Tag.TagType.EXPENSE, request.getType());
        assertEquals("#FF0000", request.getColor());
        assertEquals("icon-name", request.getIcon());
    }

    @Test
    void testTagRequest_EqualsAndHashCode() {
        TagRequest request1 = new TagRequest();
        request1.setName("Test Tag");
        request1.setType(Tag.TagType.EXPENSE);
        request1.setColor("#FF0000");
        request1.setIcon("icon");

        TagRequest request2 = new TagRequest();
        request2.setName("Test Tag");
        request2.setType(Tag.TagType.EXPENSE);
        request2.setColor("#FF0000");
        request2.setIcon("icon");

        assertEquals(request1, request2);
        assertEquals(request1.hashCode(), request2.hashCode());
    }

    @Test
    void testTagRequest_ToString() {
        TagRequest request = new TagRequest();
        request.setName("Test Tag");
        String toString = request.toString();
        assertNotNull(toString);
    }

    @Test
    void testTagRequest_Validation() {
        TagRequest request = new TagRequest();
        Set<ConstraintViolation<TagRequest>> violations = validator.validate(request);
        assertFalse(violations.isEmpty());
    }

    // TagResponse Tests
    @Test
    void testTagResponse_Constructor() {
        LocalDateTime createdAt = LocalDateTime.now();
        TagResponse response = new TagResponse(1L, 2L, "Test Tag", Tag.TagType.EXPENSE, "#FF0000", "icon", createdAt);

        assertEquals(1L, response.getId());
        assertEquals(2L, response.getUserId());
        assertEquals("Test Tag", response.getName());
        assertEquals(Tag.TagType.EXPENSE, response.getType());
        assertEquals("#FF0000", response.getColor());
        assertEquals("icon", response.getIcon());
        assertEquals(createdAt, response.getCreatedAt());
    }

    @Test
    void testTagResponse_GettersAndSetters() {
        LocalDateTime createdAt = LocalDateTime.now();
        TagResponse response = new TagResponse(1L, 2L, "Test Tag", Tag.TagType.EXPENSE, "#FF0000", "icon", createdAt);
        response.setType(Tag.TagType.INCOME);
        response.setName("Updated Tag");

        assertEquals(1L, response.getId());
        assertEquals("Updated Tag", response.getName());
        assertEquals(Tag.TagType.INCOME, response.getType());
    }

    @Test
    void testTagResponse_EqualsAndHashCode() {
        LocalDateTime createdAt = LocalDateTime.now();
        TagResponse response1 = new TagResponse(1L, 2L, "Test", Tag.TagType.EXPENSE, "#FF0000", "icon", createdAt);
        TagResponse response2 = new TagResponse(1L, 2L, "Test", Tag.TagType.EXPENSE, "#FF0000", "icon", createdAt);

        assertEquals(response1, response2);
        assertEquals(response1.hashCode(), response2.hashCode());
    }

    @Test
    void testTagResponse_ToString() {
        TagResponse response = new TagResponse(1L, 2L, "Test Tag", Tag.TagType.EXPENSE, "#FF0000", "icon", LocalDateTime.now());
        String toString = response.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("Test Tag"));
    }

    // TagTemplateResponse Tests
    @Test
    void testTagTemplateResponse_Constructor() {
        TagTemplateResponse response = new TagTemplateResponse(1L, "Test Template", Tag.TagType.EXPENSE, "#FF0000", "icon", "Description");

        assertEquals(1L, response.getId());
        assertEquals("Test Template", response.getName());
        assertEquals(Tag.TagType.EXPENSE, response.getType());
        assertEquals("#FF0000", response.getColor());
        assertEquals("icon", response.getIcon());
        assertEquals("Description", response.getDescription());
    }

    @Test
    void testTagTemplateResponse_GettersAndSetters() {
        TagTemplateResponse response = new TagTemplateResponse(1L, "Test Template", Tag.TagType.EXPENSE, "#FF0000", "icon", "Description");
        response.setType(Tag.TagType.INCOME);
        response.setName("Updated Template");

        assertEquals(1L, response.getId());
        assertEquals("Updated Template", response.getName());
        assertEquals(Tag.TagType.INCOME, response.getType());
    }

    @Test
    void testTagTemplateResponse_EqualsAndHashCode() {
        TagTemplateResponse response1 = new TagTemplateResponse(1L, "Test", Tag.TagType.EXPENSE, "#FF0000", "icon", "Desc");
        TagTemplateResponse response2 = new TagTemplateResponse(1L, "Test", Tag.TagType.EXPENSE, "#FF0000", "icon", "Desc");

        assertEquals(response1, response2);
        assertEquals(response1.hashCode(), response2.hashCode());
    }

    @Test
    void testTagTemplateResponse_ToString() {
        TagTemplateResponse response = new TagTemplateResponse(1L, "Test Template", Tag.TagType.EXPENSE, "#FF0000", "icon", "Description");
        String toString = response.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("Test Template"));
    }

    // LoginResponse Tests
    @Test
    void testLoginResponse_Constructor() {
        UserResponse user = new UserResponse(1L, "testuser", "test@example.com", LocalDateTime.now(), 1);
        LoginResponse response = new LoginResponse(user, "token123");

        assertEquals(user, response.getUser());
        assertEquals("token123", response.getToken());
    }

    @Test
    void testLoginResponse_GettersAndSetters() {
        UserResponse user = new UserResponse(1L, "testuser", "test@example.com", LocalDateTime.now(), 1);
        LoginResponse response = new LoginResponse(user, "token123");
        UserResponse newUser = new UserResponse(2L, "newuser", "new@example.com", LocalDateTime.now(), 1);
        response.setUser(newUser);
        response.setToken("newtoken");

        assertEquals(newUser, response.getUser());
        assertEquals("newtoken", response.getToken());
    }

    @Test
    void testLoginResponse_EqualsAndHashCode() {
        UserResponse user = new UserResponse(1L, "testuser", "test@example.com", LocalDateTime.now(), 1);
        LoginResponse response1 = new LoginResponse(user, "token123");
        LoginResponse response2 = new LoginResponse(user, "token123");

        assertEquals(response1, response2);
        assertEquals(response1.hashCode(), response2.hashCode());
    }

    @Test
    void testLoginResponse_ToString() {
        UserResponse user = new UserResponse(1L, "testuser", "test@example.com", LocalDateTime.now(), 1);
        LoginResponse response = new LoginResponse(user, "token123");
        String toString = response.toString();
        assertNotNull(toString);
    }

    // MonthlySpendingReport Tests
    @Test
    void testMonthlySpendingReport_Constructor() {
        List<String> tagNames = List.of("Tag1", "Tag2");
        MonthlySpendingReport report = new MonthlySpendingReport(tagNames, "Source", new BigDecimal("100.50"), 5L);

        assertEquals(2, report.getTagNames().size());
        assertEquals("Source", report.getSourceName());
        assertEquals(new BigDecimal("100.50"), report.getTotalAmount());
        assertEquals(5L, report.getTransactionCount());
    }

    @Test
    void testMonthlySpendingReport_GettersAndSetters() {
        List<String> tagNames = new ArrayList<>();
        tagNames.add("Tag1");
        MonthlySpendingReport report = new MonthlySpendingReport(tagNames, "Source", new BigDecimal("100.50"), 5L);
        List<String> newTagNames = new ArrayList<>();
        newTagNames.add("Tag2");
        report.setTagNames(newTagNames);
        report.setSourceName("Updated Source");
        report.setTotalAmount(new BigDecimal("200.00"));

        assertEquals(1, report.getTagNames().size());
        assertEquals("Updated Source", report.getSourceName());
        assertEquals(new BigDecimal("200.00"), report.getTotalAmount());
        assertEquals(5L, report.getTransactionCount());
    }

    @Test
    void testMonthlySpendingReport_EqualsAndHashCode() {
        List<String> tagNames = List.of("Tag1");
        MonthlySpendingReport report1 = new MonthlySpendingReport(tagNames, "Source", new BigDecimal("100.50"), 5L);
        MonthlySpendingReport report2 = new MonthlySpendingReport(tagNames, "Source", new BigDecimal("100.50"), 5L);

        assertEquals(report1, report2);
        assertEquals(report1.hashCode(), report2.hashCode());
    }

    @Test
    void testMonthlySpendingReport_ToString() {
        MonthlySpendingReport report = new MonthlySpendingReport(List.of("Tag1"), "Source", new BigDecimal("100.50"), 5L);
        String toString = report.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("Source"));
    }

    // SpendingBySource Tests
    @Test
    void testSpendingBySource_Constructor() {
        SpendingBySource spending = new SpendingBySource(1L, "Source", new BigDecimal("100.50"), 5L);

        assertEquals(1L, spending.getSourceId());
        assertEquals("Source", spending.getSourceName());
        assertEquals(new BigDecimal("100.50"), spending.getTotalAmount());
        assertEquals(5L, spending.getTransactionCount());
    }

    @Test
    void testSpendingBySource_GettersAndSetters() {
        SpendingBySource spending = new SpendingBySource(1L, "Source", new BigDecimal("100.50"), 5L);
        spending.setSourceName("Updated Source");
        spending.setTotalAmount(new BigDecimal("200.00"));
        spending.setTransactionCount(10L);

        assertEquals(1L, spending.getSourceId());
        assertEquals("Updated Source", spending.getSourceName());
        assertEquals(new BigDecimal("200.00"), spending.getTotalAmount());
        assertEquals(10L, spending.getTransactionCount());
    }

    @Test
    void testSpendingBySource_EqualsAndHashCode() {
        SpendingBySource spending1 = new SpendingBySource(1L, "Source", new BigDecimal("100.50"), 5L);
        SpendingBySource spending2 = new SpendingBySource(1L, "Source", new BigDecimal("100.50"), 5L);

        assertEquals(spending1, spending2);
        assertEquals(spending1.hashCode(), spending2.hashCode());
    }

    @Test
    void testSpendingBySource_ToString() {
        SpendingBySource spending = new SpendingBySource(1L, "Source", new BigDecimal("100.50"), 5L);
        String toString = spending.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("Source"));
    }

    // SpendingTrend Tests
    @Test
    void testSpendingTrend_Constructor() {
        List<SpendingTrend.SourceBreakdown> breakdowns = List.of(
                new SpendingTrend.SourceBreakdown(1L, "Source1", new BigDecimal("50.00")),
                new SpendingTrend.SourceBreakdown(2L, "Source2", new BigDecimal("50.50"))
        );
        SpendingTrend trend = new SpendingTrend("2024-01", new BigDecimal("100.50"), breakdowns);

        assertEquals("2024-01", trend.getMonth());
        assertEquals(new BigDecimal("100.50"), trend.getTotalAmount());
        assertEquals(2, trend.getSourceBreakdown().size());
    }

    @Test
    void testSpendingTrend_GettersAndSetters() {
        List<SpendingTrend.SourceBreakdown> breakdowns = new ArrayList<>();
        breakdowns.add(new SpendingTrend.SourceBreakdown(1L, "Source1", new BigDecimal("50.00")));
        SpendingTrend trend = new SpendingTrend("2024-01", new BigDecimal("100.50"), breakdowns);
        List<SpendingTrend.SourceBreakdown> newBreakdowns = new ArrayList<>();
        newBreakdowns.add(new SpendingTrend.SourceBreakdown(2L, "Source2", new BigDecimal("75.00")));
        trend.setMonth("2024-02");
        trend.setTotalAmount(new BigDecimal("200.00"));
        trend.setSourceBreakdown(newBreakdowns);

        assertEquals("2024-02", trend.getMonth());
        assertEquals(new BigDecimal("200.00"), trend.getTotalAmount());
        assertEquals(1, trend.getSourceBreakdown().size());
    }

    @Test
    void testSpendingTrend_EqualsAndHashCode() {
        List<SpendingTrend.SourceBreakdown> breakdowns = List.of(
                new SpendingTrend.SourceBreakdown(1L, "Source1", new BigDecimal("50.00"))
        );
        SpendingTrend trend1 = new SpendingTrend("2024-01", new BigDecimal("100.50"), breakdowns);
        SpendingTrend trend2 = new SpendingTrend("2024-01", new BigDecimal("100.50"), breakdowns);

        assertEquals(trend1, trend2);
        assertEquals(trend1.hashCode(), trend2.hashCode());
    }

    @Test
    void testSpendingTrend_ToString() {
        List<SpendingTrend.SourceBreakdown> breakdowns = List.of(
                new SpendingTrend.SourceBreakdown(1L, "Source1", new BigDecimal("50.00"))
        );
        SpendingTrend trend = new SpendingTrend("2024-01", new BigDecimal("100.50"), breakdowns);
        String toString = trend.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("2024-01"));
    }

    // SpendingTrend.SourceBreakdown Tests
    @Test
    void testSourceBreakdown_Constructor() {
        SpendingTrend.SourceBreakdown breakdown = new SpendingTrend.SourceBreakdown(1L, "Source", new BigDecimal("100.50"));

        assertEquals(1L, breakdown.getSourceId());
        assertEquals("Source", breakdown.getSourceName());
        assertEquals(new BigDecimal("100.50"), breakdown.getAmount());
    }

    @Test
    void testSourceBreakdown_GettersAndSetters() {
        SpendingTrend.SourceBreakdown breakdown = new SpendingTrend.SourceBreakdown(1L, "Source", new BigDecimal("100.50"));
        breakdown.setSourceName("Updated Source");
        breakdown.setAmount(new BigDecimal("200.00"));

        assertEquals(1L, breakdown.getSourceId());
        assertEquals("Updated Source", breakdown.getSourceName());
        assertEquals(new BigDecimal("200.00"), breakdown.getAmount());
    }

    @Test
    void testSourceBreakdown_EqualsAndHashCode() {
        SpendingTrend.SourceBreakdown breakdown1 = new SpendingTrend.SourceBreakdown(1L, "Source", new BigDecimal("100.50"));
        SpendingTrend.SourceBreakdown breakdown2 = new SpendingTrend.SourceBreakdown(1L, "Source", new BigDecimal("100.50"));

        assertEquals(breakdown1, breakdown2);
        assertEquals(breakdown1.hashCode(), breakdown2.hashCode());
    }

    @Test
    void testSourceBreakdown_ToString() {
        SpendingTrend.SourceBreakdown breakdown = new SpendingTrend.SourceBreakdown(1L, "Source", new BigDecimal("100.50"));
        String toString = breakdown.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("Source"));
    }
}
