import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { getAccessToken } from './authStorage';

const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl,
    prepareHeaders: (headers) => {
      const token = getAccessToken();
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Attachment', 'Client', 'Dashboard', 'Project', 'Task', 'Ticket', 'Notification', 'User'],
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (credentials) => ({
        url: '/auth/token/',
        method: 'POST',
        body: credentials,
      }),
    }),
    getMe: builder.query({
      query: () => '/accounts/users/me/',
      providesTags: ['User'],
    }),
    getUsers: builder.query({
      query: () => '/accounts/users/',
      providesTags: ['User'],
    }),
    createUser: builder.mutation({
      query: (user) => ({
        url: '/accounts/users/',
        method: 'POST',
        body: user,
      }),
      invalidatesTags: ['User'],
    }),
    getClients: builder.query({
      query: () => '/accounts/clients/',
      providesTags: ['Client'],
    }),
    createClient: builder.mutation({
      query: (client) => ({
        url: '/accounts/clients/',
        method: 'POST',
        body: client,
      }),
      invalidatesTags: ['Client', 'Dashboard'],
    }),
    updateClient: builder.mutation({
      query: ({ id, ...client }) => ({
        url: `/accounts/clients/${id}/`,
        method: 'PATCH',
        body: client,
      }),
      invalidatesTags: ['Client'],
    }),
    getDashboardSummary: builder.query({
      query: () => '/reporting/dashboard/summary/',
      providesTags: ['Dashboard'],
    }),
    getNotifications: builder.query({
      query: (params = {}) => ({
        url: '/notifications/',
        params,
      }),
      providesTags: ['Notification'],
    }),
    markNotificationRead: builder.mutation({
      query: (notificationId) => ({
        url: `/notifications/${notificationId}/mark_read/`,
        method: 'POST',
      }),
      invalidatesTags: ['Notification'],
    }),
    getProjects: builder.query({
      query: () => '/projects/',
      providesTags: ['Project'],
    }),
    getProject: builder.query({
      query: (projectId) => `/projects/${projectId}/`,
      providesTags: (result, error, projectId) => [{ type: 'Project', id: projectId }],
    }),
    createProject: builder.mutation({
      query: (project) => ({
        url: '/projects/',
        method: 'POST',
        body: project,
      }),
      invalidatesTags: ['Project', 'Dashboard'],
    }),
    getProjectAttachments: builder.query({
      query: (projectId) => ({
        url: '/projects/attachments/',
        params: { project: projectId },
      }),
      providesTags: (result, error, projectId) => [{ type: 'Attachment', id: `project-${projectId}` }],
    }),
    uploadProjectAttachment: builder.mutation({
      query: ({ projectId, file }) => {
        const formData = new FormData();
        formData.append('project', projectId);
        formData.append('file', file);
        formData.append('original_name', file.name);

        return {
          url: '/projects/attachments/',
          method: 'POST',
          body: formData,
        };
      },
      invalidatesTags: (result, error, { projectId }) => [{ type: 'Attachment', id: `project-${projectId}` }],
    }),
    getTasks: builder.query({
      query: (params = {}) => ({
        url: '/tasks/',
        params,
      }),
      providesTags: ['Task'],
    }),
    getTask: builder.query({
      query: (taskId) => `/tasks/${taskId}/`,
      providesTags: (result, error, taskId) => [{ type: 'Task', id: taskId }],
    }),
    createTask: builder.mutation({
      query: (task) => ({
        url: '/tasks/',
        method: 'POST',
        body: task,
      }),
      invalidatesTags: ['Task', 'Dashboard', 'Notification'],
    }),
    updateTask: builder.mutation({
      query: ({ id, ...task }) => ({
        url: `/tasks/${id}/`,
        method: 'PATCH',
        body: task,
      }),
      invalidatesTags: (result, error, { id }) => ['Task', 'Dashboard', 'Notification', { type: 'Task', id }],
    }),
    getTaskAttachments: builder.query({
      query: (taskId) => ({
        url: '/tasks/attachments/',
        params: { task: taskId },
      }),
      providesTags: (result, error, taskId) => [{ type: 'Attachment', id: `task-${taskId}` }],
    }),
    uploadTaskAttachment: builder.mutation({
      query: ({ taskId, file }) => {
        const formData = new FormData();
        formData.append('task', taskId);
        formData.append('file', file);
        formData.append('original_name', file.name);

        return {
          url: '/tasks/attachments/',
          method: 'POST',
          body: formData,
        };
      },
      invalidatesTags: (result, error, { taskId }) => [{ type: 'Attachment', id: `task-${taskId}` }],
    }),
    getTickets: builder.query({
      query: (params = {}) => ({
        url: '/tickets/',
        params,
      }),
      providesTags: ['Ticket'],
    }),
    getTicket: builder.query({
      query: (ticketId) => `/tickets/${ticketId}/`,
      providesTags: (result, error, ticketId) => [{ type: 'Ticket', id: ticketId }],
    }),
    updateTicket: builder.mutation({
      query: ({ id, ...ticket }) => ({
        url: `/tickets/${id}/`,
        method: 'PATCH',
        body: ticket,
      }),
      invalidatesTags: (result, error, { id }) => ['Ticket', 'Dashboard', { type: 'Ticket', id }],
    }),
    createTicket: builder.mutation({
      query: (ticket) => ({
        url: '/tickets/',
        method: 'POST',
        body: ticket,
      }),
      invalidatesTags: ['Ticket', 'Dashboard'],
    }),
    getTicketComments: builder.query({
      query: (ticketId) => ({
        url: '/tickets/comments/',
        params: { ticket: ticketId },
      }),
      providesTags: (result, error, ticketId) => [{ type: 'Ticket', id: `comments-${ticketId}` }],
    }),
    createTicketComment: builder.mutation({
      query: (comment) => ({
        url: '/tickets/comments/',
        method: 'POST',
        body: comment,
      }),
      invalidatesTags: (result, error, { ticket }) => [
        'Ticket',
        { type: 'Ticket', id: ticket },
        { type: 'Ticket', id: `comments-${ticket}` },
      ],
    }),
  }),
});

export const {
  useLoginMutation,
  useGetMeQuery,
  useGetUsersQuery,
  useCreateUserMutation,
  useGetClientsQuery,
  useCreateClientMutation,
  useUpdateClientMutation,
  useGetDashboardSummaryQuery,
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
  useGetProjectsQuery,
  useGetProjectQuery,
  useCreateProjectMutation,
  useGetProjectAttachmentsQuery,
  useUploadProjectAttachmentMutation,
  useGetTasksQuery,
  useGetTaskQuery,
  useCreateTaskMutation,
  useUpdateTaskMutation,
  useGetTaskAttachmentsQuery,
  useUploadTaskAttachmentMutation,
  useGetTicketsQuery,
  useGetTicketQuery,
  useUpdateTicketMutation,
  useCreateTicketMutation,
  useGetTicketCommentsQuery,
  useCreateTicketCommentMutation,
} = api;
