package cz.cvut.fit.expensetracker.service;

import cz.cvut.fit.expensetracker.dto.SourceRequest;
import cz.cvut.fit.expensetracker.dto.SourceResponse;
import cz.cvut.fit.expensetracker.entity.Source;
import cz.cvut.fit.expensetracker.entity.User;
import cz.cvut.fit.expensetracker.repository.SourceRepository;
import cz.cvut.fit.expensetracker.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SourceService {
    private final SourceRepository sourceRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<SourceResponse> getAllSources(Long userId) {
        return sourceRepository.findByUserId(userId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public SourceResponse getSourceById(Long userId, Long sourceId) {
        Source source = sourceRepository.findById(sourceId)
                .orElseThrow(() -> new IllegalArgumentException("Source not found"));

        if (!source.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException("Source not found");
        }

        return toResponse(source);
    }

    @Transactional
    public SourceResponse createSource(Long userId, SourceRequest request) {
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
    public SourceResponse updateSource(Long userId, Long sourceId, SourceRequest request) {
        Source source = sourceRepository.findById(sourceId)
                .orElseThrow(() -> new IllegalArgumentException("Source not found"));

        if (!source.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException("Source not found");
        }

        source.setName(request.getName());
        source.setIcon(request.getIcon());
        source.setColor(request.getColor());

        source = sourceRepository.save(source);
        return toResponse(source);
    }

    @Transactional
    public void deleteSource(Long userId, Long sourceId) {
        if (!sourceRepository.existsByIdAndUserId(sourceId, userId)) {
            throw new IllegalArgumentException("Source not found");
        }
        sourceRepository.deleteById(sourceId);
    }

    private SourceResponse toResponse(Source source) {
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

