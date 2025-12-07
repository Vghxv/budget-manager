package cz.cvut.fit.expensetracker.service;

import cz.cvut.fit.expensetracker.dto.*;
import cz.cvut.fit.expensetracker.entity.*;
import cz.cvut.fit.expensetracker.entity.UserRole;
import cz.cvut.fit.expensetracker.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {
    private final UserRepository userRepository;
    private final TagRepository tagRepository;
    private final SourceRepository sourceRepository;
    private final TransactionRepository transactionRepository;

    // User management
    @Transactional(readOnly = true)
    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::toUserResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public UserResponse getUserById(@NonNull Long userId) {
        User user = Objects.requireNonNull(userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found")));
        return toUserResponse(user);
    }

    @Transactional
    public UserResponse updateUser(@NonNull Long userId, @NonNull UpdateUserRequest request) {
        User user = Objects.requireNonNull(userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found")));

        if (!user.getUsername().equals(request.getUsername()) && 
            userRepository.existsByUsername(request.getUsername())) {
            throw new IllegalArgumentException("Username already exists");
        }
        if (!user.getEmail().equals(request.getEmail()) && 
            userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already exists");
        }

        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        
        user = userRepository.save(user);
        return toUserResponse(user);
    }

    @Transactional
    public UserResponse updateUserRole(@NonNull Long userId, @NonNull Integer role) {
        User user = Objects.requireNonNull(userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found")));
        user.setRole(UserRole.fromValue(role));
        user = userRepository.save(user);
        return toUserResponse(user);
    }

    @Transactional
    public void deleteUser(@NonNull Long userId) {
        User user = Objects.requireNonNull(userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found")));
        userRepository.delete(user);
    }

    // Tag management
    @Transactional(readOnly = true)
    public List<TagResponse> getAllTags() {
        return tagRepository.findAll().stream()
                .map(this::toTagResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public TagResponse getTagById(@NonNull Long tagId) {
        Tag tag = Objects.requireNonNull(tagRepository.findById(tagId)
                .orElseThrow(() -> new IllegalArgumentException("Tag not found")));
        return toTagResponse(tag);
    }

    @Transactional
    public TagResponse updateTag(@NonNull Long tagId, @NonNull TagRequest request) {
        Tag tag = Objects.requireNonNull(tagRepository.findById(tagId)
                .orElseThrow(() -> new IllegalArgumentException("Tag not found")));
        
        tag.setName(request.getName());
        tag.setType(request.getType());
        tag.setColor(request.getColor());
        tag.setIcon(request.getIcon());
        
        tag = tagRepository.save(tag);
        return toTagResponse(tag);
    }

    @Transactional
    public void deleteTag(@NonNull Long tagId) {
        Tag tag = Objects.requireNonNull(tagRepository.findById(tagId)
                .orElseThrow(() -> new IllegalArgumentException("Tag not found")));
        tagRepository.delete(tag);
    }

    // Source management
    @Transactional(readOnly = true)
    public List<SourceResponse> getAllSources() {
        return sourceRepository.findAll().stream()
                .map(this::toSourceResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public SourceResponse getSourceById(@NonNull Long sourceId) {
        Source source = Objects.requireNonNull(sourceRepository.findById(sourceId)
                .orElseThrow(() -> new IllegalArgumentException("Source not found")));
        return toSourceResponse(source);
    }

    @Transactional
    public SourceResponse updateSource(@NonNull Long sourceId, @NonNull SourceRequest request) {
        Source source = Objects.requireNonNull(sourceRepository.findById(sourceId)
                .orElseThrow(() -> new IllegalArgumentException("Source not found")));
        
        source.setName(request.getName());
        source.setIcon(request.getIcon());
        source.setColor(request.getColor());
        
        source = sourceRepository.save(source);
        return toSourceResponse(source);
    }

    @Transactional
    public void deleteSource(@NonNull Long sourceId) {
        Source source = Objects.requireNonNull(sourceRepository.findById(sourceId)
                .orElseThrow(() -> new IllegalArgumentException("Source not found")));
        sourceRepository.delete(source);
    }

    // Transaction management
    @Transactional(readOnly = true)
    public List<TransactionResponse> getAllTransactions() {
        return transactionRepository.findAll().stream()
                .map(this::toTransactionResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public TransactionResponse getTransactionById(@NonNull Long transactionId) {
        Transaction transaction = Objects.requireNonNull(transactionRepository.findById(transactionId)
                .orElseThrow(() -> new IllegalArgumentException("Transaction not found")));
        return toTransactionResponse(transaction);
    }

    @Transactional
    public TransactionResponse updateTransaction(@NonNull Long transactionId, @NonNull TransactionRequest request) {
        Transaction transaction = Objects.requireNonNull(transactionRepository.findById(transactionId)
                .orElseThrow(() -> new IllegalArgumentException("Transaction not found")));
        
        Source source = Objects.requireNonNull(sourceRepository.findById(Objects.requireNonNull(request.getSourceId()))
                .orElseThrow(() -> new IllegalArgumentException("Source not found")));
        
        transaction.setSource(source);
        transaction.setAmount(request.getAmount());
        transaction.setTitle(request.getTitle());
        transaction.setDescription(request.getDescription());
        transaction.setDate(request.getDate());
        transaction.setType(request.getType());
        
        // Update transaction tags
        transaction.getTransactionTags().clear();
        for (Long tagId : request.getTagIds()) {
            Tag tag = Objects.requireNonNull(tagRepository.findById(Objects.requireNonNull(tagId))
                    .orElseThrow(() -> new IllegalArgumentException("Tag not found: " + tagId)));
            TransactionTag transactionTag = new TransactionTag();
            transactionTag.setTransaction(transaction);
            transactionTag.setTag(tag);
            transaction.getTransactionTags().add(transactionTag);
        }
        
        transaction = transactionRepository.save(transaction);
        return toTransactionResponse(transaction);
    }

    @Transactional
    public void deleteTransaction(@NonNull Long transactionId) {
        Transaction transaction = Objects.requireNonNull(transactionRepository.findById(transactionId)
                .orElseThrow(() -> new IllegalArgumentException("Transaction not found")));
        transactionRepository.delete(transaction);
    }

    // Helper methods
    private UserResponse toUserResponse(@NonNull User user) {
        return new UserResponse(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getCreatedAt(),
                user.getRole().getValue()
        );
    }

    private TagResponse toTagResponse(@NonNull Tag tag) {
        return new TagResponse(
                tag.getId(),
                tag.getUser().getId(),
                tag.getName(),
                tag.getType(),
                tag.getColor(),
                tag.getIcon(),
                tag.getCreatedAt()
        );
    }

    private SourceResponse toSourceResponse(@NonNull Source source) {
        return new SourceResponse(
                source.getId(),
                source.getUser().getId(),
                source.getName(),
                source.getIcon(),
                source.getColor(),
                source.getCreatedAt()
        );
    }

    private TransactionResponse toTransactionResponse(@NonNull Transaction transaction) {
        List<Long> tagIds = transaction.getTransactionTags().stream()
                .map(tt -> tt.getTag().getId())
                .collect(Collectors.toList());
        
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
}

