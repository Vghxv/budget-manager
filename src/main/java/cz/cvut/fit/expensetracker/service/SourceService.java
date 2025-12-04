package cz.cvut.fit.expensetracker.service;

import cz.cvut.fit.expensetracker.dto.SourceRequest;
import cz.cvut.fit.expensetracker.dto.SourceResponse;
import cz.cvut.fit.expensetracker.entity.Source;
import cz.cvut.fit.expensetracker.entity.User;
import cz.cvut.fit.expensetracker.repository.SourceRepository;
import cz.cvut.fit.expensetracker.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SourceService {
    private final SourceRepository sourceRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<SourceResponse> getAllSources(@NonNull Long userId) {
        return sourceRepository.findByUserId(userId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public SourceResponse getSourceById(@NonNull Long userId, @NonNull Long sourceId) {
        Source source = sourceRepository.findById(sourceId)
                .orElseThrow(() -> new IllegalArgumentException("Source not found"));

        if (!Objects.equals(source.getUser().getId(), userId)) {
            throw new IllegalArgumentException("Source not found");
        }

        return toResponse(source);
    }

    @Transactional
    public SourceResponse createSource(@NonNull Long userId, @NonNull SourceRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Source source = new Source();
        source.setUser(user);
        source.setName(request.getName());
        source.setIcon(request.getIcon());
        source.setColor(request.getColor());

        source = sourceRepository.save(source);
        return toResponse(source);
    }

    @Transactional
    public SourceResponse updateSource(@NonNull Long userId, @NonNull Long sourceId, @NonNull SourceRequest request) {
        Source source = sourceRepository.findById(sourceId)
                .orElseThrow(() -> new IllegalArgumentException("Source not found"));

        if (!Objects.equals(source.getUser().getId(), userId)) {
            throw new IllegalArgumentException("Source not found");
        }

        source.setName(request.getName());
        source.setIcon(request.getIcon());
        source.setColor(request.getColor());

        source = sourceRepository.save(source);
        return toResponse(source);
    }

    @Transactional
    public void deleteSource(@NonNull Long userId, @NonNull Long sourceId) {
        if (!sourceRepository.existsByIdAndUserId(sourceId, userId)) {
            throw new IllegalArgumentException("Source not found");
        }
        sourceRepository.deleteById(sourceId);
    }

    private SourceResponse toResponse(@NonNull Source source) {
        return new SourceResponse(
                source.getId(),
                source.getUser().getId(),
                source.getName(),
                source.getIcon(),
                source.getColor(),
                source.getCreatedAt()
        );
    }
}

