/** Who may open the organizer space; the API checks the same (`organizerProcedure`). */
export const isOrganizer = (roles: readonly string[] | undefined): boolean =>
  roles?.some((role) => role === 'organizer' || role === 'admin') ?? false;
