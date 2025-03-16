import { relations } from "drizzle-orm/relations";
import { teams, activityLogs, users, projects, images, labels, invitations, teamMembers } from "./schema";

export const activityLogsRelations = relations(activityLogs, ({one}) => ({
	team: one(teams, {
		fields: [activityLogs.teamId],
		references: [teams.id]
	}),
	user: one(users, {
		fields: [activityLogs.userId],
		references: [users.id]
	}),
}));

export const teamsRelations = relations(teams, ({many}) => ({
	activityLogs: many(activityLogs),
	projects: many(projects),
	invitations: many(invitations),
	teamMembers: many(teamMembers),
}));

export const usersRelations = relations(users, ({many}) => ({
	activityLogs: many(activityLogs),
	invitations: many(invitations),
	teamMembers: many(teamMembers),
}));

export const projectsRelations = relations(projects, ({one, many}) => ({
	team: one(teams, {
		fields: [projects.teamId],
		references: [teams.id]
	}),
	images: many(images),
	labels: many(labels),
}));

export const imagesRelations = relations(images, ({one}) => ({
	project: one(projects, {
		fields: [images.projectId],
		references: [projects.id]
	}),
	label: one(labels, {
		fields: [images.labelId],
		references: [labels.id]
	}),
}));

export const labelsRelations = relations(labels, ({one, many}) => ({
	images: many(images),
	project: one(projects, {
		fields: [labels.projectId],
		references: [projects.id]
	}),
}));

export const invitationsRelations = relations(invitations, ({one}) => ({
	team: one(teams, {
		fields: [invitations.teamId],
		references: [teams.id]
	}),
	user: one(users, {
		fields: [invitations.invitedBy],
		references: [users.id]
	}),
}));

export const teamMembersRelations = relations(teamMembers, ({one}) => ({
	user: one(users, {
		fields: [teamMembers.userId],
		references: [users.id]
	}),
	team: one(teams, {
		fields: [teamMembers.teamId],
		references: [teams.id]
	}),
}));