/** Shapes passed to the chart components. */
import type { Impact } from '../../schema/registry';

export interface Layer {
  label: string;
  /** Colour: an impact level, or one (a single neutral series). */
  tone: Impact | 'one';
  /** The impact this band shows: its shape tags the band's right end and the legend. */
  impact?: Impact;
  /**
   * No figure is tracked for anything in this layer, so its zeros mean "not
   * tracked": the table and legend say so and the read-out leaves it out.
   */
  untracked?: boolean;
}

export interface Point {
  date: string;
  values: number[];
}

export interface Marker {
  date: string;
  /** Text in the marker box: finding number, or a letter for a data note. */
  label: string;
  /** Full description (tooltip and list below the chart). */
  text: string;
  href?: string;
  kind: 'finding' | 'note';
  /** Research entries in a finding marker (same-day entries share one); 1 for a note. */
  count?: number;
}
