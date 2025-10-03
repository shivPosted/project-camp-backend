import z from "zod";

export const UserRoles = {
  ADMIN: "admin",
  PROJECT_ADMIN: "project_admin",
  MEMBER: "member",
} as const; //as const makes the properties readonly and literals and not as string type in this case;

export const TaskStatus = {
  TODO: "todo",
  IN_PROGRESS: "in_progress",
  DONE: "done",
} as const;

const RolesValues = Object.values(UserRoles);
const TaskValues = Object.values(TaskStatus);

export const AvailableUserRoles = RolesValues;
export const AvailableTaskStatus = TaskValues;

const UserRoleSchema = z.enum(RolesValues);
const TaskStatusSchema = z.enum(TaskValues);
