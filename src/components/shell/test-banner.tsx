/** Forest strip that tells families their messages are shared. */
export function TestBanner() {
  return (
    <div className="bg-forest px-5 py-2 text-center text-small text-paper">
      <span className="caps-label mr-2">Toy passport test</span>
      Messages are shared with anyone holding this QR code.
    </div>
  );
}
