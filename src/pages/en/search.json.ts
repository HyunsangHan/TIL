import type { APIRoute } from 'astro';
import { searchIndex } from '../../lib/search-index';

export const GET: APIRoute = () => searchIndex('en');
