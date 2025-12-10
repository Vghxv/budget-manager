package cz.cvut.fit.expensetracker.service;

import cz.cvut.fit.expensetracker.dto.TransactionRequest;
import cz.cvut.fit.expensetracker.dto.TransactionResponse;
import cz.cvut.fit.expensetracker.dto.TransactionUpdateRequest;
import cz.cvut.fit.expensetracker.entity.*;
import cz.cvut.fit.expensetracker.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.lang.NonNull;
import org.springframework.lang.Nullable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.LinkedHashSet;
import java.util.stream.Collectors;
import java.util.ArrayList;

@Service
@RequiredArgsConstructor
public class TransactionService {
    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;
    private final SourceRepository sourceRepository;
    private final TagRepository tagRepository;
    private final TransactionTagRepository transactionTagRepository;

    @Transactional(readOnly = true)
    public List<TransactionResponse> getAllTransactions(@NonNull Long userId, @Nullable LocalDate startDate, @Nullable LocalDate endDate, @Nullable List<Long> tagIds) {
        List<Transaction> transactions;
        
        if (startDate != null && endDate != null && tagIds != null && !tagIds.isEmpty()) {
            transactions = transactionRepository.findByUserIdAndDateBetweenAndTagIds(userId, startDate, endDate, tagIds);
        } else if (startDate != null && endDate != null) {
            transactions = transactionRepository.findByUserIdAndDateBetween(userId, startDate, endDate);
        } else if (tagIds != null && !tagIds.isEmpty()) {
            transactions = transactionRepository.findByUserIdAndTagIds(userId, tagIds);
        } else {
            transactions = transactionRepository.findByUserId(userId);
        }
        
        return transactions.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public TransactionResponse getTransactionById(@NonNull Long userId, @NonNull Long transactionId) {
        Transaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new IllegalArgumentException("Transaction not found"));

        if (!Objects.equals(transaction.getUser().getId(), userId)) {
            throw new IllegalArgumentException("Transaction not found");
        }

        return toResponse(transaction);
    }

    @Transactional
    public TransactionResponse createTransaction(@NonNull Long userId, @NonNull TransactionRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Long sourceId = request.getSourceId();
        if (sourceId == null) {
            throw new IllegalArgumentException("Source ID is required");
        }
        Source source = sourceRepository.findById(sourceId)
                .orElseThrow(() -> new IllegalArgumentException("Source not found"));

        if (!Objects.equals(source.getUser().getId(), userId)) {
            throw new IllegalArgumentException("Source not found");
        }

        Transaction transaction = new Transaction();
        transaction.setUser(user);
        transaction.setSource(source);
        transaction.setAmount(request.getAmount());
        transaction.setTitle(request.getTitle());
        transaction.setDescription(request.getDescription());
        transaction.setDate(request.getDate());
        transaction.setType(request.getType());

        transaction = transactionRepository.save(transaction);

        // Create transaction-tag associations
        List<Long> tagIds = request.getTagIds();
        if (tagIds == null) {
            throw new IllegalArgumentException("Tag IDs are required");
        }
        
        // Fetch all tags and validate
        List<Tag> tags = new ArrayList<>();
        for (Long tagId : tagIds) {
            if (tagId == null) {
                throw new IllegalArgumentException("Tag ID cannot be null");
            }
            Tag tag = tagRepository.findById(tagId)
                    .orElseThrow(() -> new IllegalArgumentException("Tag not found: " + tagId));

            if (!Objects.equals(tag.getUser().getId(), userId)) {
                throw new IllegalArgumentException("Tag not found: " + tagId);
            }
            tags.add(tag);
        }
        
        // Validate tag rules
        validateTagRules(tags);
        
        // Create transaction-tag associations
        for (Tag tag : tags) {
            TransactionTag transactionTag = new TransactionTag();
            transactionTag.setTransaction(transaction);
            transactionTag.setTag(tag);
            transactionTagRepository.save(transactionTag);
        }

        return toResponse(transaction);
    }

    @Transactional
    public TransactionResponse updateTransaction(@NonNull Long userId, @NonNull Long transactionId, @NonNull TransactionRequest request) {
        Transaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new IllegalArgumentException("Transaction not found"));

        if (!Objects.equals(transaction.getUser().getId(), userId)) {
            throw new IllegalArgumentException("Transaction not found");
        }

        Long sourceId = request.getSourceId();
        if (sourceId == null) {
            throw new IllegalArgumentException("Source ID is required");
        }
        Source source = sourceRepository.findById(sourceId)
                .orElseThrow(() -> new IllegalArgumentException("Source not found"));

        if (!Objects.equals(source.getUser().getId(), userId)) {
            throw new IllegalArgumentException("Source not found");
        }

        transaction.setSource(source);
        transaction.setAmount(request.getAmount());
        transaction.setTitle(request.getTitle());
        transaction.setDescription(request.getDescription());
        transaction.setDate(request.getDate());
        transaction.setType(request.getType());

        // Update tags
        transactionTagRepository.deleteByTransactionId(transactionId);
        List<Long> tagIds = request.getTagIds();
        if (tagIds == null) {
            throw new IllegalArgumentException("Tag IDs are required");
        }
        
        // Fetch all tags and validate
        List<Tag> tags = new ArrayList<>();
        for (Long tagId : tagIds) {
            if (tagId == null) {
                throw new IllegalArgumentException("Tag ID cannot be null");
            }
            Tag tag = tagRepository.findById(tagId)
                    .orElseThrow(() -> new IllegalArgumentException("Tag not found: " + tagId));

            if (!Objects.equals(tag.getUser().getId(), userId)) {
                throw new IllegalArgumentException("Tag not found: " + tagId);
            }
            tags.add(tag);
        }
        
        // Validate tag rules
        validateTagRules(tags);
        
        // Create transaction-tag associations
        for (Tag tag : tags) {
            TransactionTag transactionTag = new TransactionTag();
            transactionTag.setTransaction(transaction);
            transactionTag.setTag(tag);
            transactionTagRepository.save(transactionTag);
        }

        transaction = transactionRepository.save(transaction);
        return toResponse(transaction);
    }

    @Transactional
    public TransactionResponse updateTransactionPartial(@NonNull Long userId, @NonNull Long transactionId, @NonNull TransactionUpdateRequest request) {
        Transaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new IllegalArgumentException("Transaction not found"));

        if (!Objects.equals(transaction.getUser().getId(), userId)) {
            throw new IllegalArgumentException("Transaction not found");
        }

        // Store original type to prevent changes
        Transaction.TransactionType originalType = transaction.getType();

        // Only update fields that are provided (not null)
        if (request.getSourceId() != null) {
            Long sourceId = request.getSourceId();
            if (sourceId == null) {
                throw new IllegalArgumentException("Source ID is required");
            }
            Source source = sourceRepository.findById(sourceId)
                    .orElseThrow(() -> new IllegalArgumentException("Source not found"));

            if (!Objects.equals(source.getUser().getId(), userId)) {
                throw new IllegalArgumentException("Source not found");
            }
            transaction.setSource(source);
        }

        if (request.getAmount() != null) {
            transaction.setAmount(request.getAmount());
        }

        if (request.getTitle() != null) {
            String trimmedTitle = request.getTitle().trim();
            if (!trimmedTitle.isEmpty()) {
                transaction.setTitle(trimmedTitle);
            } else {
                throw new IllegalArgumentException("Title cannot be empty");
            }
        }

        if (request.getDescription() != null) {
            transaction.setDescription(request.getDescription().trim());
        }

        if (request.getDate() != null) {
            transaction.setDate(request.getDate());
        }

        // Update tags only if provided
        if (request.getTagIds() != null) {
            // Remove duplicates and nulls while preserving order
            Set<Long> uniqueTagIds = new LinkedHashSet<>(request.getTagIds());
            List<Long> deduplicatedTagIds = uniqueTagIds.stream()
                    .filter(Objects::nonNull)
                    .collect(Collectors.toList());
            
            // Fetch all tags and validate
            List<Tag> tags = new ArrayList<>();
            for (Long tagId : deduplicatedTagIds) {
                if (tagId == null) {
                    throw new IllegalArgumentException("Tag ID cannot be null");
                }
                Tag tag = tagRepository.findById(tagId)
                        .orElseThrow(() -> new IllegalArgumentException("Tag not found: " + tagId));

                if (!Objects.equals(tag.getUser().getId(), userId)) {
                    throw new IllegalArgumentException("Tag not found: " + tagId);
                }

                // Ensure tag type matches transaction type
                if ((tag.getType() == Tag.TagType.EXPENSE && originalType != Transaction.TransactionType.EXPENSE) ||
                    (tag.getType() == Tag.TagType.INCOME && originalType != Transaction.TransactionType.INCOME)) {
                    throw new IllegalArgumentException("Cannot assign a tag of type " + tag.getType() + " to a transaction of type " + originalType);
                }
                tags.add(tag);
            }
            
            // Validate tag rules
            validateTagRules(tags);

            // Delete existing tags and create new ones
            // Use @Modifying with flushAutomatically=true to ensure delete executes before inserts
            transactionTagRepository.deleteByTransactionId(transactionId);
            
            for (Tag tag : tags) {
                TransactionTag transactionTag = new TransactionTag();
                transactionTag.setTransaction(transaction);
                transactionTag.setTag(tag);
                transactionTagRepository.save(transactionTag);
            }
        }

        transaction = transactionRepository.save(transaction);
        return toResponse(transaction);
    }

    @Transactional
    public void deleteTransaction(@NonNull Long userId, @NonNull Long transactionId) {
        if (!transactionRepository.existsByIdAndUserId(transactionId, userId)) {
            throw new IllegalArgumentException("Transaction not found");
        }
        transactionRepository.deleteById(transactionId);
    }

    private TransactionResponse toResponse(@NonNull Transaction transaction) {
        List<Long> tagIds = transactionTagRepository.findTagIdsByTransactionId(transaction.getId());
        return new TransactionResponse(
                transaction.getId(),
                transaction.getUser().getId(),
                tagIds,
                transaction.getSource().getId(),
                transaction.getAmount(),
                transaction.getTitle(),
                transaction.getDescription(),
                transaction.getDate(),
                transaction.getType()
        );
    }

    /**
     * Validates tag rules for transactions:
     * 1. A transaction cannot have both "salary" and "supermarket" tags
     * 2. A transaction cannot have both INCOME and EXPENSE tag types
     */
    private void validateTagRules(@NonNull List<Tag> tags) {
        if (tags == null || tags.isEmpty()) {
            return;
        }

        boolean hasSalary = false;
        boolean hasSupermarket = false;
        boolean hasIncome = false;
        boolean hasExpense = false;

        for (Tag tag : tags) {
            String tagName = tag.getName().toLowerCase();
            if (tagName.equals("salary")) {
                hasSalary = true;
            }
            if (tagName.equals("supermarket")) {
                hasSupermarket = true;
            }
            if (tag.getType() == Tag.TagType.INCOME) {
                hasIncome = true;
            }
            if (tag.getType() == Tag.TagType.EXPENSE) {
                hasExpense = true;
            }
        }

        if (hasSalary && hasSupermarket) {
            throw new IllegalArgumentException("A transaction cannot have both salary tag and supermarket tag");
        }

        if (hasIncome && hasExpense) {
            throw new IllegalArgumentException("A transaction cannot have both income and expense tags");
        }
    }
}

