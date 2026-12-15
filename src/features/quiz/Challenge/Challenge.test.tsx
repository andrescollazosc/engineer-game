import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Challenge } from './Challenge';

describe('Challenge', () => {
  it('opción única: marca la correcta y avisa si acertó', async () => {
    const onDone = vi.fn();
    render(<Challenge challenge={{ type: 'mc', question: '¿?', options: ['Mal', 'Bien'], answer: 1, explanation: 'Porque sí.' }} onDone={onDone} />);
    await userEvent.click(screen.getByRole('button', { name: 'Mal' }));
    expect(screen.getByText('No exactamente')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bien' })).toHaveClass('ok');
    await userEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    expect(onDone).toHaveBeenCalledWith(false);
  });

  it('ordenar: acierta solo con el orden escrito en el contenido', async () => {
    const onDone = vi.fn();
    render(<Challenge challenge={{ type: 'order', question: '¿?', options: ['Uno', 'Dos', 'Tres'], explanation: 'Así.' }} onDone={onDone} />);
    for (const name of ['Uno', 'Dos', 'Tres']) await userEvent.click(screen.getByRole('button', { name }));
    await userEvent.click(screen.getByRole('button', { name: 'Comprobar' }));
    await userEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    expect(onDone).toHaveBeenCalledWith(true);
  });

  it('emparejar: no deja comprobar hasta clasificar todo', async () => {
    const onDone = vi.fn();
    render(<Challenge challenge={{ type: 'match', question: '¿?', categories: ['A', 'B'], items: [['x', 0], ['y', 1]], explanation: 'Así.' }} onDone={onDone} />);
    const check = screen.getByRole('button', { name: 'Comprobar' });
    expect(check).toBeDisabled();
    await userEvent.click(screen.getByRole('group', { name: 'x' }).querySelector('button')!);
    expect(check).toBeDisabled();
    await userEvent.click(screen.getByRole('group', { name: 'y' }).querySelectorAll('button')[1]!);
    await userEvent.click(check);
    await userEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    expect(onDone).toHaveBeenCalledWith(true);
  });

  it('varias respuestas: falla si falta una', async () => {
    const onDone = vi.fn();
    render(<Challenge challenge={{ type: 'multi', question: '¿?', options: ['A', 'B', 'C'], answers: [0, 2], explanation: 'Así.' }} onDone={onDone} />);
    await userEvent.click(screen.getByRole('button', { name: 'A' }));
    await userEvent.click(screen.getByRole('button', { name: 'Comprobar' }));
    await userEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    expect(onDone).toHaveBeenCalledWith(false);
  });
});
