import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskForm from '../components/TaskForm';

describe('TaskForm', () => {
  const projects = [{ _id: 'p1', name: 'Cloud Migration' }];

  it('shows validation error when submitted with empty title', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<TaskForm projects={projects} onSubmit={onSubmit} onCancel={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: /create task/i }));

    expect(screen.getByText(/task title must be at least 2 characters/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits valid task data', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<TaskForm projects={projects} onSubmit={onSubmit} onCancel={vi.fn()} />);

    await user.type(screen.getByLabelText(/task title/i), 'Configure CI');
    await user.click(screen.getByRole('button', { name: /create task/i }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Configure CI',
        project: 'p1',
        status: 'To Do',
        priority: 'Medium',
      })
    );
  });
});
