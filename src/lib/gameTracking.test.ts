import test from 'node:test';
import assert from 'node:assert/strict';
import { togglePurchasedInLibrary, toggleWatchedInLibrary, toggleWatchlistInLibrary } from './library';
import { mergeMediaMetadata } from './metadataRefresh';
import { sortMedia } from './sort';
import type { Media } from './types';

const game: Media = {
  id: 620, title: 'Portal', media_type: 'game', source: 'igdb',
  poster_path: null, backdrop_path: null, overview: '', vote_average: 8, popularity: 1,
};

test('purchase toggles only matching playlist game and provider', () => {
  const steam: Media = { ...game, source: 'steam', isPurchased: true };
  const movie: Media = { ...game, media_type: 'movie', source: 'tmdb' };
  const playlist = [game, steam, movie];
  const result = togglePurchasedInLibrary(playlist, [], game);
  assert.equal(result.watchlist[0].isPurchased, true);
  assert.equal(result.watchlist[1], steam);
  assert.equal(result.watchlist[2], movie);
  assert.equal(togglePurchasedInLibrary(result.watchlist, [], game).watchlist[0].isPurchased, false);
  assert.equal(togglePurchasedInLibrary(playlist, [], movie).watchlist, playlist);
  assert.deepEqual(togglePurchasedInLibrary([], [game], game), { watchlist: [], watched: [game] });
});

test('played game returns to playlist as purchased, keeping favorite but dropping pin', () => {
  const played = toggleWatchedInLibrary([{ ...game, isFavorite: true, pinnedAt: '2026-01-01' }], [], game);
  assert.equal(played.watched[0].isFavorite, true);
  assert.equal(played.watched[0].pinnedAt, undefined);
  const returned = toggleWatchlistInLibrary([], played.watched, game);
  assert.equal(returned.watchlist[0].isPurchased, true);
  assert.equal(returned.watchlist[0].isFavorite, true);
  assert.equal(returned.watched.length, 0);
});

test('game metadata cannot overwrite source identity or purchased actions', () => {
  const rawg: Media = { ...game, source: 'rawg', isPurchased: true, isFavorite: true };
  const result = mergeMediaMetadata(rawg, { ...game, id: 999, isPurchased: false }, 42);
  assert.equal(result.id, 620);
  assert.equal(result.source, 'rawg');
  assert.equal(result.isPurchased, true);
  assert.equal(result.isFavorite, true);
});

test('upcoming games receive release priority without displacing pinned titles', () => {
  const soon = new Date();
  soon.setDate(soon.getDate() + 2);
  const upcoming: Media = { ...game, release_date: soon.toISOString().slice(0, 10), date_added: '2020-01-01' };
  const recent: Media = { ...game, id: 621, date_added: new Date().toISOString() };
  const pinned: Media = { ...game, id: 622, pinnedAt: '2026-01-01' };
  assert.deepEqual(sortMedia([recent, upcoming, pinned]).map(({ id }) => id), [622, 620, 621]);
});
