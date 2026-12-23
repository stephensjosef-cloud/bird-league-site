import type { Metadata } from 'next';
import Link from 'next/link';
import LegalPage, { legalStyles as s } from '@/components/LegalPage';

// SOURCE OF RECORD: docs/privacy.html in the bird-league-app repo.
// This page mirrors it. The wording below is legal text that is also shown
// in the app during signup and is the target of the App Store privacy policy
// URL. Do not edit the copy here. Edit docs/privacy.html first, then mirror.

export const metadata: Metadata = {
  title: 'Privacy Policy - Bird League',
  description:
    'What data Bird League collects, how it is used, who receives it, and what your rights are.',
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" meta="Last updated: December 23, 2026" footer={<>
      <p style={{ margin: '0 0 8px' }}>
        This policy is also shown in the Bird League app during signup.
      </p>
      <p style={{ margin: 0 }}>
        <Link href="/support">Support</Link>
        {' · '}
        <Link href="/terms">Terms of Service</Link>
      </p>
    </>}>
      <h2 style={s.h2}>1. Information We Collect</h2>
      <p style={s.p}>We collect the following types of information:</p>
      <p style={s.p}>
        Account Information: Email address, display name, date of birth, and password (stored
        securely via our authentication provider).
      </p>
      <p style={s.p}>
        Age Range: Where Apple shares your age range with the App, we store it with your account
        and use it to apply age rules. On iPhone we also store the app transaction id Apple gives
        Bird League for your Apple Account, so that a parent who withdraws consent through Apple
        can lock the account. It is deleted with your account.
      </p>
      <p style={s.p}>
        Sighting Data: Species identified, GPS coordinates of sightings, date and time, and
        associated photos or audio recordings you choose to upload.
      </p>
      <p style={s.p}>
        Device Information: If you turn on notifications, we store a push notification token for
        your device and its platform (iOS or Android) so that we can send them. We do not store
        your device&apos;s name, model, or operating system version. Crash and error reports,
        described under Sentry in section 3, include your device&apos;s model and operating system
        version.
      </p>
      <p style={s.p}>
        Time Zone: Your phone&apos;s time zone, so your day in the game ends at your local midnight.
      </p>
      <p style={s.p}>
        Location Data: GPS coordinates are collected when you log a sighting or set your Patch.
        Location data is stored with your sighting records and your Patch. Screens that show birds
        near you also send your position so the app can answer; we do not keep it. If you
        identify a bird by sound, your coordinates are
        also sent to our identification server, described in section 3. We never share location
        data with advertisers.
      </p>
      <p style={s.p}>
        Open Leagues: When you tap Play now, or when we place you in an Open League
        automatically, we pick your league by flyway, a large region such as the Pacific Flyway.
        We work out your flyway from your Patch, or else from the last bird you logged with a
        location. If we have neither, Play now uses your phone&apos;s time zone, and automatic
        placement uses All Flyways. We work it out again at the start of each season. Only the
        flyway is used to choose your league. Your league&apos;s name shows its flyway, but
        other players never see where you are.
      </p>
      <p style={s.p}>
        Crews and Dares: When crews and Dares are available to you, you can choose to play in a
        crew, or we may put you in one if you are in no Open League and have not chosen how to
        play. You can change that in Settings &gt; How I play. We match crew partners once a week.
        Your partner sees your display name, avatar and clan, and how many points each of you has
        put toward your shared weekly goal. If you are Open to Dares, another birder in your
        flyway may see your display name in a one-week Dare. Joining an Open League with Play now
        turns Open to Dares on unless you have already said no, and you can turn it off in
        Settings &gt; How I play. Neither one shows where you are or which birds you logged. Only
        players who are 18 or older with a public profile are matched or dared.
      </p>
      <p style={s.p}>
        Rarity Alerts: When you log a bird with a photo and it is rare where you saw it, players
        in your leagues whose Patch, or the area where they usually log birds, is within about
        50 km (30 miles) of that spot may get an alert. It names the bird and says it was near
        them, without giving the place. In an Open League it never names you; in your other
        leagues it does.
      </p>
      <p style={s.p}>
        What Other Players See: Every signed-in player can see the birds you log on the Everyone
        feed: the species, your photo, the points and the time. The feed never shows where you
        were. Players who share a league with you also see the notes you add to a sighting. If
        you turn Public profile off in Settings, other players see only your name, avatar
        and clan. Your bio, counts, lists, badges and medals are hidden, and your posts stay out of
        the Everyone feed. Players in your leagues still see your birds. A photo accepted into a
        bird&apos;s gallery is shown on that bird&apos;s page to every signed-in player, credited
        &quot;Photo:&quot; and your display name, which opens your profile. If your profile is
        private, it is credited &quot;Photo: Bird League birder&quot; and does not open your
        profile.
      </p>
      <p style={s.p}>
        Action Shots: When one of your photos appears in a bird&apos;s Action shots, it is shown
        with your display name. If your profile is private, it is shown as &quot;Bird League
        birder&quot; instead.
      </p>
      <p style={s.p}>
        If you submit a photo to a bird&apos;s gallery, we send it to Google&apos;s Gemini to
        check that it shows that bird and meets our photo rules. Submitting is your choice each
        time. A photo accepted into a gallery shows your display name, or Bird League birder if
        your profile is private. You can remove it at any time, and it is deleted with your
        account. Your first gallery photo that passes the check is also emailed to us, with your
        display name, so a person can approve it.
      </p>
      <p style={s.p}>
        Bird Bucks: A record of the Bird Bucks you earn and spend, linked to your account, used
        to show your balance and history and to prevent abuse. Other players cannot see your
        balance.
      </p>

      <h2 style={s.h2}>2. How We Use Your Information</h2>
      <p style={s.p}>We use your information to:</p>
      <ul style={s.ul}>
        <li style={s.li}>Operate and improve the App</li>
        <li style={s.li}>Process and display your sightings, scores, and league standings</li>
        <li style={s.li}>
          Identify birds from audio recordings (processed via our BirdNET integration)
        </li>
        <li style={s.li}>Send you notifications about leagues, matchups, and App updates</li>
        <li style={s.li}>Enforce our Terms of Service</li>
        <li style={s.li}>Respond to support requests</li>
      </ul>

      <h2 style={s.h2}>3. Third-Party Services</h2>
      <p style={s.p}>We use the following third-party services to operate the App:</p>
      <p style={s.p}>
        Supabase: Database hosting, authentication, and file storage (supabase.com). Your account
        data, sightings, and uploaded photos are stored on Supabase infrastructure.
      </p>
      <p style={s.p}>
        Google (Gemini): When you identify a bird by photo, the photo is sent to Google&apos;s
        Gemini API for identification. Nothing is sent when you take or choose a photo. The photo
        stays on your device until you tap Identify this photo, and if you cancel instead, it is
        never sent. Only the image is sent. No user id, no location, and no account information goes
        with it. Google returns candidate species names, confidence scores, and a short description
        of the field marks visible in the photo. When you submit a photo to a bird&apos;s gallery,
        that photo is also sent to Google&apos;s Gemini API, to check that it shows that bird and
        meets our photo rules. Only the photo and our checking instructions are sent. No user id,
        no account information and no sighting location goes with it, but any details your camera
        saved inside the photo file go with it; we remove those details before a photo is shown in
        a gallery. Google returns the species it sees, yes or no answers about the photo (such as
        whether a person or a watermark is in it) and scores for sharpness, light, framing and
        background, and we keep that answer with your submission. Photo ID is available to players
        18 and older. Gallery submissions are also open only to players 18 and older.
      </p>
      <p style={s.p}>
        BirdNET / Railway: Audio recordings you submit for bird identification are transmitted to
        our BirdNET analysis server hosted on Railway. If you have granted location access, your
        precise GPS coordinates are sent along with the recording to improve identification
        accuracy. No user id or account information is sent.
      </p>
      <p style={s.p}>
        Expo: We use Expo to build the App and to deliver over-the-air updates. When the App checks
        for an update, Expo receives your device platform, the App version, and your IP address.
      </p>
      <p style={s.p}>
        Expo push notifications: If you turn on notifications, each one is delivered through
        Expo&apos;s push notification service, which passes it to Apple or Google. Expo receives
        your device&apos;s push token and the text of the notification.
      </p>
      <p style={s.p}>
        Sentry: We use Sentry (Functional Software, Inc., doing business as Sentry) to find and fix
        crashes and errors in the App. When the App crashes or hits an error, it sends Sentry a
        report: what went wrong and where in the App&apos;s code, your device&apos;s model and
        operating system version, the App version, and a short record of what the App did just
        before, such as the requests it sent to our servers. That record can include your user id,
        a random code that identifies your account. Reports never include your name, email address,
        photos, sound recordings or location. The App also tells Sentry when a session starts and
        ends, so we can see how often it crashes. As with any internet request, Sentry receives your
        IP address. Sentry stores reports in the United States and deletes them after a set period;
        they are not removed when you delete your account.
      </p>
      <p style={s.p}>
        Wikipedia: When Bird League has no short fact of its own for a species, the App asks
        Wikipedia for that species&apos; article summary. Only the species name is sent. The
        request comes from your device, so Wikipedia receives your IP address, as with any website.
      </p>
      <p style={s.p}>
        The catalog&apos;s bird photos load from iNaturalist and bird recordings stream from
        Xeno-canto, straight from your device, so those sites receive your IP address. Maps use
        Apple Maps on iPhone and Google Maps on Android, and looking up an address uses your
        phone&apos;s own address service.
      </p>
      <p style={s.p}>
        Resend: We use Resend to send notification emails, such as when a new week starts in your
        league and your starters are not set. Resend also sends the emails that confirm your
        account and reset your password. Resend receives your email address and the text of
        the email, which can include your display name and your league&apos;s name. Resend also
        sends the monthly Pecking Order email, only to players who leave the Pecking Order email
        setting on. A Pecking Order email can include other players&apos; display names, their
        sighting photos and the short stories they chose to share, and every Pecking Order email
        has an unsubscribe link. When you report something, the report (both players&apos; names,
        the reason and any note you add) is emailed to our moderation inbox through Resend.
      </p>
      <p style={s.p}>
        We do not sell your personal data to third parties. We do not use your data for targeted
        advertising.
      </p>

      <h2 style={s.h2}>4. Data Retention</h2>
      <p style={s.p}>
        We retain your account information and sighting data for as long as your account is active.
      </p>
      <p style={s.p}>
        You can delete your account at any time from the Profile tab. Deletion happens immediately
        and cannot be undone.
      </p>
      <p style={s.p}>
        Permanently deleted: your email address and password, every sighting you have logged
        including its GPS coordinates and notes, every photo you have uploaded, every photo you
        submitted to a bird&apos;s gallery with the result of its check and the copy shown in the
        gallery, your date of birth,
        your age range, your Patch and everything recorded on it including its location, its journal and the local
        names you gave birds, every mystery post you have submitted together with its photo and the
        answers on it, your saved birds, your push notification tokens, your notification settings,
        your clan membership, your league memberships, your missions and their progress, your
        chapter stamps and First Flight steps, your Field Quizzes, your Field Report history, your
        weekly clan targets, and any
        claim to a bird&apos;s first Action shot.
      </p>
      <p style={s.p}>
        Anonymized and kept: your profile record is kept as an anonymous placeholder so that other
        members&apos; league history does not break. Your display name is replaced with &quot;Former
        Member&quot; and your avatar, bio, clan and date of birth are erased. The placeholder holds
        no personal information about you.
      </p>
      <p style={s.p}>
        Kept under that placeholder: your badges, your Bird Bucks history, your duels and duel
        results, your trophies and championships, your league challenges (with any Field Quiz you
        used to answer one), your weekly lineups, and your league standings, matchups and rosters.
        These are part of other players&apos; history. A matchup, a duel or a challenge is one
        record shared by two players, so deleting your side of it would erase the other
        player&apos;s history of it as well and rewrite everyone&apos;s season. These
        records stay attached to the placeholder and no longer identify you.
      </p>
      <p style={s.p}>
        Kept: messages you posted in league chat stay visible to that league, shown as sent by
        &quot;Former Member&quot;.
      </p>
      <p style={s.p}>
        Legally required records: if the law requires us to retain a specific record relating to
        your account, such as a record of a legal request we have received, we keep only that
        record, only for as long as the law requires, and then delete it. This does not apply to
        anything listed above as permanently deleted.
      </p>

      <h2 style={s.h2}>5. Your Rights</h2>
      <p style={s.p}>Depending on your location, you may have the following rights:</p>
      <p style={s.p}>
        Access: Request a copy of the personal data we hold about you.
        <br />
        Correction: Request correction of inaccurate data.
        <br />
        Deletion: Request deletion of your account and personal data.
        <br />
        Portability: Request your data in a portable format.
        <br />
        eBird export: You can sign in at birdleague.app/export with your Bird League email and
        password to download your sightings as a file that eBird can import. The file is saved on
        your own device, and Bird League sends nothing to eBird; you upload it to eBird yourself.
        We keep a record of which sightings you have downloaded and when, so the next export can
        leave them out, and that record is deleted with your account.
        <br />
        Opt-Out: Opt out of non-essential communications.
      </p>
      <p style={s.p}>
        California residents have additional rights under the CCPA, including the right to know
        what personal information is collected and the right to request deletion. To exercise any
        of these rights, contact us at{' '}
        <a href="mailto:birdleaguehq@gmail.com">birdleaguehq@gmail.com</a>.
      </p>

      <h2 style={s.h2}>6. If You Live in Canada</h2>
      <p style={s.p}>
        Bird League stores your data in the United States, and the companies named in section 3
        are based in the United States and may process it there or in other countries. If you live
        in Canada, you can ask us for a copy of the personal information we hold about you, ask us
        to correct it, or ask us to delete it, by writing to our privacy officer, Josef Stephens,
        at <a href="mailto:birdleaguehq@gmail.com">birdleaguehq@gmail.com</a>. You can also change
        your display name, bio and avatar on your Profile, and delete your account from the Profile
        tab, at any time. If you live in Quebec, you have these same rights.
      </p>

      <h2 style={s.h2}>7. Children&apos;s Privacy</h2>
      <p style={s.p}>
        The App is not directed at children under 13. We do not knowingly collect personal
        information from children under 13. If we become aware that a user is under 13, we will
        promptly delete their account and associated data. Users aged 13 to 17 may use the App
        with parental consent.
      </p>
      <p style={s.p}>
        Players under 18 can&apos;t join Open Leagues, and join other leagues only by a code
        someone sends them. Their profiles start private, and they can choose to make them
        public. A player who shares no league with them can&apos;t challenge them to a duel or
        like their birds, and won&apos;t see them on the Everyone feed, in the Pecking Order or
        in other lists of birders, except the member list of a clan they both belong to. A rare
        bird they log never sends an alert.
      </p>

      <h2 style={s.h2}>8. Security</h2>
      <p style={s.p}>
        We implement reasonable technical and organizational security measures to protect your
        data, including encrypted data transmission (TLS), secure authentication, and access
        controls. However, no method of transmission over the internet is 100% secure, and we
        cannot guarantee absolute security.
      </p>

      <h2 style={s.h2}>9. Tracking and Do Not Track</h2>
      <p style={s.p}>
        Bird League does not track you across other apps or websites, and no one tracks you through
        Bird League. Because there is no such tracking, the App does not change how it works when
        your browser or device sends a Do Not Track signal.
      </p>

      <h2 style={s.h2}>10. Changes to This Policy</h2>
      <p style={s.p}>
        We may update this Privacy Policy from time to time. We will notify you of material changes
        through the App or by email. Continued use of the App after changes take effect constitutes
        acceptance.
      </p>

      <h2 style={s.h2}>11. Contact</h2>
      <p style={s.p}>
        Questions about this Privacy Policy? Contact us at{' '}
        <a href="mailto:birdleaguehq@gmail.com">birdleaguehq@gmail.com</a>.
      </p>
      <p style={s.p}>
        Privacy officer: Josef Stephens,{' '}
        <a href="mailto:birdleaguehq@gmail.com">birdleaguehq@gmail.com</a>.
      </p>
    </LegalPage>
  );
}
