/** Forest strip on every family page: messages here are public to the toy's holders. */
export function PassportBanner() {
  return (
    <div className="bg-forest px-5 py-2 text-center text-small text-paper">
      <span className="caps-label mr-2">Shared passport</span>
      Anyone who scans this toy can read the messages here.
    </div>
  );
}
