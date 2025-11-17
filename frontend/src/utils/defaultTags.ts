import { tagApi, tagTemplateApi } from '../services/api';
import type { TagTemplate } from '../types';

/**
 * Creates default tags for a new user based on tag templates
 * @param userId - The user ID to create tags for
 * @returns Promise that resolves when default tags are created
 */
export const createDefaultTagsForUser = async (userId: number): Promise<void> => {
  try {
    // Get tag templates
    const templates = await tagTemplateApi.getAll();
    
    // Select common default templates (first 8 templates as defaults)
    const defaultTemplates = templates.slice(0, 8);
    
    // Create tags from templates
    const createPromises = defaultTemplates.map(template =>
      tagApi.create(userId, {
        name: template.name,
        type: template.type,
        color: template.color,
        icon: template.icon,
      }).catch(error => {
        // Ignore errors if tag already exists or creation fails
        console.warn(`Failed to create default tag "${template.name}":`, error);
      })
    );
    
    await Promise.all(createPromises);
  } catch (error) {
    console.error('Error creating default tags:', error);
    // Don't throw - allow user to continue even if default tags fail
  }
};

