import { useState } from 'react';
import { googleSubscribeUrl, useCalendarFeed } from './CalendarFeedProvider';

/** Profile tab: subscribe to the workouts in Google Calendar (or any calendar app that takes a link). */
export function CalendarSettings() {
  const feed = useCalendarFeed();
  const [copied, setCopied] = useState(false);

  const unavailable: Partial<Record<typeof feed.availability, string>> = {
    unconfigured: "Calendar subscriptions aren't switched on in this build. See SETUP.md.",
    'needs-account': 'Sign in above to subscribe to your workouts in Google Calendar. The calendar is served from your account, so it stays up to date when the app is closed.',
    loading: 'Checking…',
  };

  const copy = async () => {
    if (!feed.url) return;
    try {
      await navigator.clipboard.writeText(feed.url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy this link:', feed.url);
    }
  };

  return (
    <section className="section">
      <span className="eyebrow">Calendar</span>
      {feed.availability !== 'ready' ? (
        <p className="muted small" style={{ marginTop: 14 }}>
          {unavailable[feed.availability]}
        </p>
      ) : (
        <>
          <div className="field" style={{ marginTop: 6 }}>
            <div>
              <div className="lbl">Workout calendar</div>
              <div className="hint">Planned workouts for the next eight weeks, and the ones you've finished</div>
            </div>
            <button
              className="toggle"
              role="switch"
              aria-checked={!!feed.url}
              aria-label="Workout calendar"
              disabled={feed.busy}
              onClick={() => void (feed.url ? feed.turnOff() : feed.turnOn())}
            />
          </div>
          {feed.url && (
            <>
              <div className="btn-row" style={{ marginTop: 14 }}>
                <a className="btn accent" href={googleSubscribeUrl(feed.url)} target="_blank" rel="noopener noreferrer">
                  Add to Google Calendar
                </a>
                <button className="btn" onClick={() => void copy()}>
                  {copied ? 'Copied' : 'Copy link (Apple, Outlook)'}
                </button>
              </div>
              <p className="muted small" style={{ marginTop: 12 }}>
                Google checks for changes every few hours, so edits can take a while to show up. Anyone with the link can see
                your workouts; if you shared it by mistake,{' '}
                <button className="link small" disabled={feed.busy} onClick={() => void feed.resetLink()}>
                  make a new link
                </button>{' '}
                and add the calendar again.
              </p>
            </>
          )}
          {feed.error && (
            <p className="note" role="alert" style={{ marginTop: 14 }}>
              {feed.error}
            </p>
          )}
        </>
      )}
    </section>
  );
}
