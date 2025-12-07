package cz.cvut.fit.expensetracker.service;

import cz.cvut.fit.expensetracker.dto.TagResponse;
import cz.cvut.fit.expensetracker.entity.Tag;
import cz.cvut.fit.expensetracker.entity.User;
import cz.cvut.fit.expensetracker.entity.UserFavoriteTag;
import cz.cvut.fit.expensetracker.repository.TagRepository;
import cz.cvut.fit.expensetracker.repository.UserFavoriteTagRepository;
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
public class FavoriteTagService {
    private final UserFavoriteTagRepository favoriteTagRepository;
    private final UserRepository userRepository;
    private final TagRepository tagRepository;

    @Transactional(readOnly = true)
    public List<TagResponse> getFavoriteTags(@NonNull Long userId) {
        List<Tag> tags = favoriteTagRepository.findTagsByUserId(userId);
        return tags.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public TagResponse addFavoriteTag(@NonNull Long userId, @NonNull Long tagId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Tag tag = tagRepository.findById(tagId)
                .orElseThrow(() -> new IllegalArgumentException("Tag not found"));

        if (!Objects.equals(tag.getUser().getId(), userId)) {
            throw new IllegalArgumentException("Tag not found");
        }

        if (favoriteTagRepository.existsByUserIdAndTagId(userId, tagId)) {
            return toResponse(tag);
        }

        UserFavoriteTag favoriteTag = new UserFavoriteTag();
        favoriteTag.setUser(user);
        favoriteTag.setTag(tag);
        favoriteTagRepository.save(favoriteTag);

        return toResponse(tag);
    }

    @Transactional
    public void removeFavoriteTag(@NonNull Long userId, @NonNull Long tagId) {
        if (!favoriteTagRepository.existsByUserIdAndTagId(userId, tagId)) {
            throw new IllegalArgumentException("Favorite tag not found");
        }
        favoriteTagRepository.deleteByUserIdAndTagId(userId, tagId);
    }

    private TagResponse toResponse(@NonNull Tag tag) {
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

