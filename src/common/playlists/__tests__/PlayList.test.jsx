import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { getPlaysByFilter } from 'common/services/plays';
import PlayList from '../PlayList';

// One locally exported play, used by the fallback when the backend is unavailable
jest.mock('plays', () => ({ __esModule: true, TicTacToe: () => null }), { virtual: true });
jest.mock('common/services/plays', () => ({ getPlaysByFilter: jest.fn() }));
jest.mock('common/spinner/spinner', () => () => <div data-testid="loader" />);
jest.mock('../DynamicBanner', () => () => null);
jest.mock('../PlayThumbnail', () => ({ play }) => <li>{play.name}</li>);
// Jest resolves 'constants' to the Node.js core module, not src/constants
jest.mock('constants', () => ({ SORT_OPTIONS: ['Newest', 'Oldest'] }));

const renderPlayList = (url = '/plays') =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <PlayList />
    </MemoryRouter>
  );

describe('PlayList', () => {
  beforeEach(() => {
    getPlaysByFilter.mockReset();
  });

  it('shows the local plays instead of loading forever when the backend is unavailable', async () => {
    getPlaysByFilter.mockRejectedValue(new Error('Network Error'));
    renderPlayList();

    expect(await screen.findByText('Tic Tac Toe')).toBeInTheDocument();
    expect(screen.queryByTestId('loader')).not.toBeInTheDocument();
  });

  it('filters the local plays by the search text when the backend is unavailable', async () => {
    getPlaysByFilter.mockRejectedValue(new Error('Network Error'));
    renderPlayList('/plays?text=quiz');

    expect(await screen.findByText('Play not found')).toBeInTheDocument();
    expect(screen.queryByText('Tic Tac Toe')).not.toBeInTheDocument();
  });

  it('shows "Play not found" when no plays are returned', async () => {
    getPlaysByFilter.mockResolvedValue([]);
    renderPlayList();

    expect(await screen.findByText('Play not found')).toBeInTheDocument();
    expect(screen.queryByTestId('loader')).not.toBeInTheDocument();
  });
});
