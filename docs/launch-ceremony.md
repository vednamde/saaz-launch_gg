# Launch ceremony run of show

## Before the event

- Set `NEXT_PUBLIC_LAUNCH_REDIRECT_URL` to the verified SAAZ website destination.
- Set `LAUNCH_ADMIN_PIN` privately in the event deployment environment.
- Confirm DNS and hosting serve the destination over HTTPS.
- If using ceremony audio, add `snip.mp3`, `fanfare.mp3`, and `applause.mp3` under `public/launch/sounds/`.
- Open `/launch` on the presentation computer and confirm the display and audio output.

## Rehearsal

1. Open **Admin** and enter the event PIN.
2. Leave **Rehearsal** selected.
3. Check **Arm launch button for VIP**.
4. Run **Test celebration**, or close the panel and cut the ribbon.
5. Confirm the welcome, countdown, and rehearsal completion card.
6. Use **Replay** or **Reset** to return to standby.

## Live ceremony

1. In Admin, switch to **Live**.
2. Confirm the website is live after checking DNS and hosting.
3. Check **Arm launch button for VIP**.
4. Press **F** for full-screen presentation.
5. Invite the presenter to press **Cut the ribbon & launch website** (or drag the scissors across the ribbon).
6. The ceremony redirects to the configured destination after the countdown. **Enter website** skips the remaining countdown.

Sound is muted by default and can be enabled with the sound control or **M**. Press **Esc** to close Admin. **R** resets the ceremony; in Live mode the operator must confirm the reset.
