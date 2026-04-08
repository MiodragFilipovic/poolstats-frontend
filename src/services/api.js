import axios from 'axios';

const BASE_URL = 'http://localhost:8080/api';

const api = axios.create({ baseURL: BASE_URL });

// ── Clubs ──────────────────────────────────────────────
export const getClubs = () => api.get('/clubs');
export const getClub = (id) => api.get(`/clubs/${id}`);
export const getClubPlayers = (id) => api.get(`/clubs/${id}/players`);
export const getClubTournaments = (id) => api.get(`/clubs/${id}/tournaments`);

// ── Players ────────────────────────────────────────────
export const getPlayers = ({ search = '', page = 0, size = 20, sort = 'rating' } = {}) =>
  api.get('/players', { params: { ...(search ? { search } : {}), page, size, sort } });
export const getPlayer = (id) => api.get(`/players/${id}`);
export const getPlayerStats = (id) => api.get(`/players/${id}/stats`);
export const getPlayerH2H = (id) => api.get(`/players/${id}/h2h`);
export const getEligiblePartners = (id, clubIds = []) => {
  const params = clubIds.length > 0 ? { clubIds: clubIds.join(',') } : {};
  return api.get(`/players/${id}/eligible-partners`, { params });
};

// ── Tournaments ────────────────────────────────────────
export const getTournaments = ({ search = '', page = 0, size = 20 } = {}) =>
  api.get('/tournaments', { params: { ...(search ? { search } : {}), page, size } });
export const getTournament = (id) => api.get(`/tournaments/${id}`);
export const getTournamentMatches = (id, { page = 0, size = 25 } = {}) =>
  api.get(`/tournaments/${id}/matches`, { params: { page, size } });
export const getTournamentStats = (id) => api.get(`/tournaments/${id}/stats`);

// ── Sync ──────────────────────────────────────────────
export const syncFull = () => api.get('/sync/full');
export const syncClubs = () => api.get('/sync/clubs');
export const syncPlayers = () => api.get('/sync/players');
export const syncLatestTournaments = () => api.get('/sync/tournaments/latest');
export const syncTournamentsForYear = (year) => api.get(`/sync/tournaments/year/${year}`);
export const syncAllTournaments = () => api.get('/sync/tournaments/all');
export const syncLatestMatches = () => api.get('/sync/matches/latest');
export const syncMatchesForTournament = (externalId) => api.get(`/sync/matches/tournament/${externalId}`);
export const syncStatsForTournament = (externalId) => api.get(`/sync/stats/tournament/${externalId}`);
export const syncAllMatches = () => api.get('/sync/matches/all');
export const syncMatchesForAllDbTournaments = () => api.get('/sync/matches/all-db');
export const syncFixWinners = () => api.get('/sync/fix-winners');
export const fixRatingHistoryForPlayer = (playerId) => api.get(`/sync/fix-ratings/player/${playerId}`);
export const fixRatingHistoryForAllPlayers = () => api.get('/sync/fix-ratings/all');
export const fixWinsLossesForPlayer = (playerId) => api.get(`/sync/fix-wins-losses/player/${playerId}`);
export const fixWinsLossesForAllPlayers = () => api.get('/sync/fix-wins-losses/all');

