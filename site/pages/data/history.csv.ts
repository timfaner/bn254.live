/**
 * The overview's history as CSV (linked from home/History.astro): the total
 * per day, split by impact, with the number of last known values that day.
 * Built once as a static file: /data/history.csv.
 */
import type { APIRoute } from 'astro';
import { getData } from '../../utils/data';
import { historyCsv } from '../../utils/home';

export const GET: APIRoute = () =>
  new Response(historyCsv(getData().points), {
    headers: { 'Content-Type': 'text/csv; charset=utf-8' },
  });
