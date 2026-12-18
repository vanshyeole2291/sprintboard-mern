import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskBoardPage from '../pages/TaskBoardPage';
import { projectsApi, tasksApi } from '../services/api';

vi.mock('../services/api', () => ({
  getErrorMessage: (err, fallback) => err?.message || fallback,
  projectsApi: {
    list: vi.fn(),
  },
  tasksApi: {
    list: vi.fn(),
    update: vi.fn(),
    create: vi.fn(),
    remove: vi.fn(),
  },
}));

describe('TaskBoardPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders tasks and updates task status', async () => {
    const user = userEvent.setup();
    projectsApi.list.mockResolvedValue({
      projects: [{ _id: 'p1', name: 'Cloud Migration' }],
    });
    tasksApi.list.mockResolvedValue({
      tasks: [
        {
          _id: 't1',
          title: 'Audit VPC',
          status: 'To Do',
          priority: 'High',
          project: { _id: 'p1', name: 'Cloud Migration' },
        },
      ],
    });
    tasksApi.update.mockResolvedValue({ task: { _id: 't1', status: 'In Progress' } });

    render(<TaskBoardPage />);

    expect(await screen.findByText('Audit VPC')).toBeInTheDocument();

    const select = screen.getByLabelText(/change status for audit vpc/i);
    await user.selectOptions(select, 'In Progress');

    await waitFor(() => {
      expect(tasksApi.update).toHaveBeenCalledWith('t1', { status: 'In Progress' });
    });
  });

  it('displays API error message when loading fails', async () => {
    projectsApi.list.mockRejectedValue(new Error('Network error'));
    tasksApi.list.mockRejectedValue(new Error('Network error'));

    render(<TaskBoardPage />);

    expect(await screen.findByText(/network error/i)).toBeInTheDocument();
  });
});
