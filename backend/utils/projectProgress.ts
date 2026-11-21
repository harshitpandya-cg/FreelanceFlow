import Task from "../models/Task";
import Project from "../models/Project";

/**
 * Automatically recalculate and update a project's progress percentage
 * based on the ratio of completed tasks to total tasks.
 */
export async function updateProjectProgress(projectId: string): Promise<number | null> {
  try {
    const tasks = await Task.find({ project: projectId });
    if (!tasks || tasks.length === 0) {
      return null; 
    }

    const completed = tasks.filter((t) => t.status === "Completed").length;
    const progress = Math.round((completed / tasks.length) * 100);

    await Project.findByIdAndUpdate(projectId, { progress });
    return progress;
  } catch (error) {
    console.error("Failed to update project progress:", error);
    return null;
  }
}
