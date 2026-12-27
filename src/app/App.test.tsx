import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('App', () => {
  it('termine l’onboarding et ouvre le carrefour des huit univers', async () => {
    render(<App />);

    expect(await screen.findByRole('heading', { name: 'Qui part à l’aventure ?' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Passer l’introduction' }));
    fireEvent.change(screen.getByLabelText('Prénom ou pseudonyme'), { target: { value: 'Maddie' } });
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));

    fireEvent.click(screen.getByLabelText('Je confirme un usage familial privé.'));
    fireEvent.click(screen.getByLabelText('Sans code'));
    expect(screen.queryByLabelText('Code parent à quatre chiffres')).not.toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('Avec code'));
    expect(screen.getByRole('button', { name: 'Ouvrir les univers' })).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Code parent à quatre chiffres'), { target: { value: '1234' } });
    fireEvent.click(screen.getByRole('button', { name: 'Ouvrir les univers' }));

    expect(await screen.findByRole('heading', { name: 'Choisis ton univers' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /La Forêt des Lucioles/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /La Colline des Réveils/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Le Port des Explorateurs/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /L’École des Lutins/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Le Jardin des Merveilles/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /La Fabrique à Bidules/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Village des Émotions/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Maison des Souris/ }));
    expect(screen.getByText('0 / 150')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Mon carnet' }));
    expect(screen.getByText('Quand je veux')).toBeInTheDocument();
    expect(screen.getByText('Repas')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Je mets la table/ }));
    const sheet = within(screen.getByRole('dialog'));
    expect(sheet.getAllByRole('button').map(button => button.textContent)).toEqual(['Écouter', 'Valider', 'Retour']);
    fireEvent.click(sheet.getByRole('button', { name: 'Retour' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Je mets la table/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Valider' }));
    await screen.findByText(/Ta demande est partie/);
    fireEvent.click(screen.getByRole('button', { name: /Je mets la table/ }));
    expect(screen.getByRole('button', { name: 'Valider' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Retour' }));
    fireEvent.click(screen.getByRole('button', { name: 'Accueil' }));
    fireEvent.click(screen.getByRole('button', { name: /Espace parent/ }));
    const code = await screen.findByLabelText('Code à quatre chiffres', {}, { timeout: 5000 });
    fireEvent.change(code, { target: { value: '1234' } });
    fireEvent.click(screen.getByRole('button', { name: 'Ouvrir' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Valider' }));
    await screen.findByText(/Aucune demande en attente/);
    fireEvent.click(screen.getByRole('button', { name: 'Accueil' }));
    fireEvent.click(screen.getByRole('button', { name: 'Mes univers' }));
    fireEvent.click(screen.getByRole('button', { name: /Maison des Souris/ }));
    expect(screen.getByText('1 / 150')).toBeInTheDocument();
  });
});
