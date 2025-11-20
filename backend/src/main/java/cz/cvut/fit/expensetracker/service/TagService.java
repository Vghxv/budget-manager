package cz.cvut.fit.expensetracker.service;

import cz.cvut.fit.expensetracker.dto.TagRequest;
import cz.cvut.fit.expensetracker.dto.TagResponse;
import cz.cvut.fit.expensetracker.entity.Tag;
import cz.cvut.fit.expensetracker.entity.User;
import cz.cvut.fit.expensetracker.repository.TagRepository;
import cz.cvut.fit.expensetracker.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TagService {
    private final TagRepository tagRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<TagResponse> getAllTags(Long userId) {
        return tagRepository.findByUserId(userId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<TagResponse> getTagsByType(Long userId, Tag.TagType type) {
        return tagRepository.findByUserIdAndType(userId, type).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public TagResponse getTagById(Long userId, Long tagId) {
        Tag tag = tagRepository.findById(tagId)
                .orElseThrow(() -> new IllegalArgumentException("Tag not found"));
        
        if (!tag.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException("Tag not found");
        }
        
        return toResponse(tag);
    }

    @Transactional
    public TagResponse createTag(Long userId, TagRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Tag tag = new Tag();
        tag.setUser(user);
        tag.setName(request.getName());
        tag.setType(request.getType());
        tag.setColor(request.getColor());
        tag.setIcon(request.getIcon());

        tag = tagRepository.save(tag);
        return toResponse(tag);
    }

    @Transactional
    public TagResponse updateTag(Long userId, Long tagId, TagRequest request) {
        Tag tag = tagRepository.findById(tagId)
                .orElseThrow(() -> new IllegalArgumentException("Tag not found"));

        if (!tag.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException("Tag not found");
        }

        tag.setName(request.getName());
        tag.setType(request.getType());
        tag.setColor(request.getColor());
        tag.setIcon(request.getIcon());

        tag = tagRepository.save(tag);
        return toResponse(tag);
    }

    @Transactional
    public void deleteTag(Long userId, Long tagId) {
        if (!tagRepository.existsByIdAndUserId(tagId, userId)) {
            throw new IllegalArgumentException("Tag not found");
        }
        tagRepository.deleteById(tagId);
    }

    private TagResponse toResponse(Tag tag) {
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
}

