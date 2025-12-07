import { tagApi, tagTemplateApi, sourceApi } from '../services/api';
import type { TagTemplate } from '../types';

/**
 * Creates default tags and sources for a new user based on tag templates
 * Also creates a "salary" income tag and "cash" source
 * @param userId - The user ID to create tags and sources for
 * @returns Promise that resolves when default tags and sources are created
 */
export const createDefaultTagsForUser = async (userId: number): Promise<void> => {
  try {
    // Get tag templates
    const templates = await tagTemplateApi.getAll();
    
    // Select common default templates (first 8 templates as defaults)
    const defaultTemplates = templates.slice(0, 8);
    
    // Create tags from templates
    const createTagPromises = defaultTemplates.map(template =>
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
    
    // Create "salary" income tag
    const salaryTagPromise = tagApi.create(userId, {
      name: 'salary',
      type: 'INCOME',
      color: '#22c55e',
      icon: '💼',
    }).catch(error => {
      // Ignore errors if tag already exists or creation fails
      console.warn('Failed to create "salary" tag:', error);
    });

    // Create "cash" source
    const cashSourcePromise = sourceApi.create(userId, {
      name: 'cash',
      icon: '💵',
      color: '#10b981',
    }).catch(error => {
      // Ignore errors if source already exists or creation fails
      console.warn('Failed to create "cash" source:', error);
    });
    
    await Promise.all([...createTagPromises, salaryTagPromise, cashSourcePromise]);
  } catch (error) {
    console.error('Error creating default tags and sources:', error);
    // Don't throw - allow user to continue even if default tags/sources fail
  }
};

