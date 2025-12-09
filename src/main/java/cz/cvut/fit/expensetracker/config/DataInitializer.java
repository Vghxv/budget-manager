package cz.cvut.fit.expensetracker.config;

import cz.cvut.fit.expensetracker.entity.*;
import cz.cvut.fit.expensetracker.entity.UserRole;
import cz.cvut.fit.expensetracker.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.lang.NonNull;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {
    
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final TagRepository tagRepository;
    private final SourceRepository sourceRepository;
    private final TransactionRepository transactionRepository;
    private final UserFavoriteTagRepository userFavoriteTagRepository;

    @Override
    @Transactional
    public void run(String... args) {
        User demoUser = initializeDemoUser();
        if (demoUser != null) {
            initializeDemoData(demoUser);
        }
        User administratorUser = initializeAdministratorUser();
        if (administratorUser != null) {
            initializeDemoData(administratorUser);
        }
    }

    private User initializeDemoUser() {
        String demoUsername = "developer";
        
        if (!userRepository.existsByUsername(demoUsername)) {
            User demoUser = new User();
            demoUser.setUsername(demoUsername);
            demoUser.setEmail("developer@expensetracker.local");
            demoUser.setPasswordHash(passwordEncoder.encode("developer123"));
            demoUser.setRole(UserRole.DEVELOPER); // Set role to developer
            
            demoUser = userRepository.save(demoUser);
            log.info("Demo user '{}' created successfully", demoUsername);
            return demoUser;
        } else {
            User existingUser = userRepository.findByUsername(demoUsername).orElse(null);
            log.info("Demo user '{}' already exists", demoUsername);
            
            // Update existing developer account to have DEVELOPER role if it doesn't have it
            if (existingUser != null && existingUser.getRole() == null) {
                existingUser.setRole(UserRole.DEVELOPER);
                userRepository.save(existingUser);
                log.info("Updated developer account role to DEVELOPER");
            }
            
            // Check if demo data already exists
            if (existingUser != null && tagRepository.findByUserId(existingUser.getId()).isEmpty()) {
                log.info("Initializing demo data for existing user");
                return existingUser;
            }
            return null;
        }
    }
    private User initializeAdministratorUser() {
        String administratorUsername = "admin";
        if (!userRepository.existsByUsername(administratorUsername)) {
            User administratorUser = new User();
            administratorUser.setUsername(administratorUsername);
            administratorUser.setEmail("admin@expensetracker.local");
            administratorUser.setPasswordHash(passwordEncoder.encode("admin123"));
            administratorUser.setRole(UserRole.ADMINISTRATOR); // Set role to administrator
            administratorUser = userRepository.save(administratorUser);
            log.info("Administrator user '{}' created successfully", administratorUsername);
            return administratorUser;
        } else {
            User existingUser = userRepository.findByUsername(administratorUsername).orElse(null);
            log.info("Administrator user '{}' already exists", administratorUsername);
            return existingUser;
        }    
    }

    private void initializeDemoData(@NonNull User user) {
        log.info("Populating demo data for user '{}'", user.getUsername());
        
        // Create tags
        List<Tag> tags = Objects.requireNonNull(createTags(user), "Tags list cannot be null");
        tagRepository.saveAll(tags);
        
        // Create sources
        List<Source> sources = Objects.requireNonNull(createSources(user), "Sources list cannot be null");
        sourceRepository.saveAll(sources);
        
        // Create transactions
        List<Transaction> transactions = Objects.requireNonNull(createTransactions(user, tags, sources), "Transactions list cannot be null");
        transactionRepository.saveAll(transactions);
        
        // Create favorite tags
        createFavoriteTags(user, tags);
        
        log.info("Demo data populated successfully: {} tags, {} sources, {} transactions",
                tags.size(), sources.size(), transactions.size());
    }

    private List<Tag> createTags(User user) {
        List<Tag> tags = new ArrayList<>();
        
        // Expense tags
        tags.add(createTag(user, "Groceries", Tag.TagType.EXPENSE, "#f97316", "🛒"));
        tags.add(createTag(user, "Dining Out", Tag.TagType.EXPENSE, "#ec4899", "🍽️"));
        tags.add(createTag(user, "Transportation", Tag.TagType.EXPENSE, "#06b6d4", "🚗"));
        tags.add(createTag(user, "Utilities", Tag.TagType.EXPENSE, "#8b5cf6", "💡"));
        tags.add(createTag(user, "Entertainment", Tag.TagType.EXPENSE, "#6366f1", "🎬"));
        tags.add(createTag(user, "Shopping", Tag.TagType.EXPENSE, "#d946ef", "🛍️"));
        tags.add(createTag(user, "Healthcare", Tag.TagType.EXPENSE, "#ef4444", "⚕️"));
        tags.add(createTag(user, "Housing", Tag.TagType.EXPENSE, "#f59e0b", "🏠"));
        
        // Income tags
        tags.add(createTag(user, "Salary", Tag.TagType.INCOME, "#22c55e", "💼"));
        tags.add(createTag(user, "Freelance", Tag.TagType.INCOME, "#84cc16", "💻"));
        tags.add(createTag(user, "Investment", Tag.TagType.INCOME, "#14b8a6", "📈"));
        
        return tags;
    }

    private Tag createTag(User user, String name, Tag.TagType type, String color, String icon) {
        Tag tag = new Tag();
        tag.setUser(user);
        tag.setName(name);
        tag.setType(type);
        tag.setColor(color);
        tag.setIcon(icon);
        return tag;
    }

    private List<Source> createSources(User user) {
        List<Source> sources = new ArrayList<>();
        
        sources.add(createSource(user, "Bank Debit Card", "🏦", "#3b82f6"));
        sources.add(createSource(user, "Credit Card", "💳", "#ec4899"));
        sources.add(createSource(user, "Cash", "💵", "#10b981"));
        
        return sources;
    }

    private Source createSource(User user, String name, String icon, String color) {
        Source source = new Source();
        source.setUser(user);
        source.setName(name);
        source.setIcon(icon);
        source.setColor(color);
        return source;
    }

    private List<Transaction> createTransactions(User user, List<Tag> tags, List<Source> sources) {
        List<Transaction> transactions = new ArrayList<>();
        
        // Get specific tags for easier reference
        Tag groceriesTag = tags.get(0);
        Tag diningTag = tags.get(1);
        Tag transportTag = tags.get(2);
        Tag utilitiesTag = tags.get(3);
        Tag entertainmentTag = tags.get(4);
        Tag shoppingTag = tags.get(5);
        Tag healthcareTag = tags.get(6);
        Tag housingTag = tags.get(7);
        Tag salaryTag = tags.get(8);
        Tag freelanceTag = tags.get(9);
        Tag investmentTag = tags.get(10);
        
        // Get sources
        Source bankCard = sources.get(0);
        Source creditCard = sources.get(1);
        Source cash = sources.get(2);
        
        LocalDate today = LocalDate.now();
        
        // November 2025 - Income transactions
        transactions.add(createTransaction(user, bankCard, salaryTag, new BigDecimal("5000.00"),
                "Monthly salary", "Regular monthly salary payment", today.minusDays(20), Transaction.TransactionType.INCOME));
        transactions.add(createTransaction(user, bankCard, freelanceTag, new BigDecimal("750.00"),
                "Freelance project payment", "Payment for completed web development project", today.minusDays(10), Transaction.TransactionType.INCOME));
        transactions.add(createTransaction(user, bankCard, investmentTag, new BigDecimal("200.00"),
                "Stock dividend", "Quarterly dividend payment from investment portfolio", today.minusDays(8), Transaction.TransactionType.INCOME));
        
        // November 2025 - Expense transactions
        transactions.add(createTransaction(user, bankCard, groceriesTag, new BigDecimal("85.50"),
                "Weekly grocery shopping", "Purchased fresh produce, dairy, and pantry staples", today.minusDays(1), Transaction.TransactionType.EXPENSE));
        transactions.add(createTransaction(user, creditCard, diningTag, new BigDecimal("45.00"),
                "Dinner with friends", "Evening meal at Italian restaurant", today.minusDays(2), Transaction.TransactionType.EXPENSE));
        transactions.add(createTransaction(user, bankCard, transportTag, new BigDecimal("50.00"),
                "Gas for car", "Filled up tank at Shell station", today.minusDays(3), Transaction.TransactionType.EXPENSE));
        transactions.add(createTransaction(user, bankCard, utilitiesTag, new BigDecimal("150.00"),
                "Electric bill", "Monthly electricity bill for November", today.minusDays(5), Transaction.TransactionType.EXPENSE));
        transactions.add(createTransaction(user, cash, entertainmentTag, new BigDecimal("25.00"),
                "Movie tickets", "Two tickets for evening show at theater", today.minusDays(6), Transaction.TransactionType.EXPENSE));
        transactions.add(createTransaction(user, bankCard, groceriesTag, new BigDecimal("62.30"),
                "Groceries and supplies", "Weekly shopping trip for household essentials", today.minusDays(7), Transaction.TransactionType.EXPENSE));
        transactions.add(createTransaction(user, creditCard, shoppingTag, new BigDecimal("120.00"),
                "New shoes", "Purchased running shoes from Nike store", today.minusDays(9), Transaction.TransactionType.EXPENSE));
        transactions.add(createTransaction(user, cash, healthcareTag, new BigDecimal("75.00"),
                "Doctor visit", "Routine checkup appointment", today.minusDays(11), Transaction.TransactionType.EXPENSE));
        transactions.add(createTransaction(user, bankCard, housingTag, new BigDecimal("1200.00"),
                "Monthly rent", "Rent payment for November", today.minusDays(15), Transaction.TransactionType.EXPENSE));
        transactions.add(createTransaction(user, bankCard, groceriesTag, new BigDecimal("95.75"),
                "Monthly grocery shopping", "Large shopping trip for monthly supplies", today.minusDays(16), Transaction.TransactionType.EXPENSE));
        transactions.add(createTransaction(user, creditCard, diningTag, new BigDecimal("35.50"),
                "Coffee and lunch", "Lunch break at local coffee shop", today.minusDays(4), Transaction.TransactionType.EXPENSE));
        transactions.add(createTransaction(user, bankCard, transportTag, new BigDecimal("60.00"),
                "Gas station", "Fuel fill-up", today.minusDays(12), Transaction.TransactionType.EXPENSE));
        transactions.add(createTransaction(user, bankCard, utilitiesTag, new BigDecimal("85.00"),
                "Internet bill", "Monthly internet service payment", today.minusDays(14), Transaction.TransactionType.EXPENSE));
        
        // October 2025 - More historical data
        LocalDate lastMonth = today.minusMonths(1);
        transactions.add(createTransaction(user, bankCard, salaryTag, new BigDecimal("5000.00"),
                "Monthly salary", "Monthly salary payment", lastMonth.withDayOfMonth(1), Transaction.TransactionType.INCOME));
        transactions.add(createTransaction(user, bankCard, groceriesTag, new BigDecimal("320.00"),
                "Monthly groceries", "October grocery expenses", lastMonth.withDayOfMonth(15), Transaction.TransactionType.EXPENSE));
        transactions.add(createTransaction(user, bankCard, housingTag, new BigDecimal("1200.00"),
                "Monthly rent", "Rent payment for October", lastMonth.withDayOfMonth(5), Transaction.TransactionType.EXPENSE));
        transactions.add(createTransaction(user, creditCard, diningTag, new BigDecimal("180.00"),
                "Dining out", "October restaurant expenses", lastMonth.withDayOfMonth(20), Transaction.TransactionType.EXPENSE));
        transactions.add(createTransaction(user, bankCard, utilitiesTag, new BigDecimal("220.00"),
                "Utilities", "Electric and internet", lastMonth.withDayOfMonth(10), Transaction.TransactionType.EXPENSE));
        
        // September 2025
        LocalDate twoMonthsAgo = today.minusMonths(2);
        transactions.add(createTransaction(user, bankCard, salaryTag, new BigDecimal("5000.00"),
                "Monthly salary", "Monthly salary payment", twoMonthsAgo.withDayOfMonth(1), Transaction.TransactionType.INCOME));
        transactions.add(createTransaction(user, bankCard, groceriesTag, new BigDecimal("285.00"),
                "Monthly groceries", "September grocery expenses", twoMonthsAgo.withDayOfMonth(15), Transaction.TransactionType.EXPENSE));
        transactions.add(createTransaction(user, bankCard, housingTag, new BigDecimal("1200.00"),
                "Monthly rent", "Rent payment for September", twoMonthsAgo.withDayOfMonth(5), Transaction.TransactionType.EXPENSE));
        transactions.add(createTransaction(user, creditCard, entertainmentTag, new BigDecimal("150.00"),
                "Entertainment", "Concert tickets and events", twoMonthsAgo.withDayOfMonth(18), Transaction.TransactionType.EXPENSE));
        
        return transactions;
    }

    private Transaction createTransaction(User user, Source source, Tag tag, BigDecimal amount,
                                         String title, String description, LocalDate date,
                                         Transaction.TransactionType type) {
        Transaction transaction = new Transaction();
        transaction.setUser(user);
        transaction.setSource(source);
        transaction.setAmount(amount);
        transaction.setTitle(title);
        transaction.setDescription(description);
        transaction.setDate(date);
        transaction.setType(type);
        
        // Create the transaction-tag relationship
        TransactionTag transactionTag = new TransactionTag();
        transactionTag.setTransaction(transaction);
        transactionTag.setTag(tag);
        transaction.getTransactionTags().add(transactionTag);
        
        return transaction;
    }

    private void createFavoriteTags(User user, List<Tag> tags) {
        // Add Groceries, Dining Out, and Salary as favorites
        if (tags.size() >= 9) {
            createFavoriteTag(user, tags.get(0)); // Groceries
            createFavoriteTag(user, tags.get(1)); // Dining Out
            createFavoriteTag(user, tags.get(8)); // Salary
        }
    }

    private void createFavoriteTag(User user, Tag tag) {
        UserFavoriteTag favorite = new UserFavoriteTag();
        favorite.setUser(user);
        favorite.setTag(tag);
        userFavoriteTagRepository.save(favorite);
    }
}
