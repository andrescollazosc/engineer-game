import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { GameProvider, useGame } from '../../progress/GameProvider';
import { ProfileDialog } from './ProfileDialog';

function Current() {
  return <output aria-label="perfil actual">{useGame().me.name}</output>;
}

const setup = () => render(<GameProvider><Current /><ProfileDialog onClose={() => {}} /></GameProvider>);

describe('ProfileDialog', () => {
  it('crear un perfil con Enter lo deja como perfil actual', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Nuevo perfil' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Nombre' }), 'Lu{Enter}');
    expect(screen.getByRole('status', { name: '' })).toHaveTextContent('Perfil creado. Ahora juega Lu.');
    expect(screen.getByLabelText('perfil actual')).toHaveTextContent('Lu');
  });

  it('borrar un perfil pide confirmación y vuelve al primero', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Nuevo perfil' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Nombre' }), 'Lu{Enter}');
    await userEvent.click(screen.getByRole('button', { name: 'Editar Lu' }));
    await userEvent.click(screen.getByRole('button', { name: 'Borrar perfil' }));
    expect(screen.getByLabelText('perfil actual')).toHaveTextContent('Lu');
    await userEvent.click(screen.getByRole('button', { name: 'Toca otra vez: se borra su progreso' }));
    expect(screen.getByLabelText('perfil actual')).toHaveTextContent('Jugador 1');
    expect(screen.queryByRole('button', { name: /^Lu,/ })).not.toBeInTheDocument();
  });
});
