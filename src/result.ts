import type { CommandResult, FieldInfo, Row } from 'postgrejs';

/**
 * One column of a result, named as `pg` names it.
 *
 * The first seven fields are `pg`'s own, so code written against
 * `result.fields[0].name` keeps working; the rest is what PostgreJS knows
 * on top of it and `pg` never had.
 */
export interface PostgrejsFieldInfo {
  /** The column's name, as the server described it. */
  name: string;
  /** OID of the table the column came from, 0 for a computed one. */
  tableID: number;
  /** The column's position in that table, 0 for a computed one. */
  columnID: number;
  /** OID of the column's type. */
  dataTypeID: number;
  /** The type's fixed width in bytes, -1 when it is variable. */
  dataTypeSize: number;
  /** The type's modifier - a `varchar(20)`'s 20 - or -1 when it has none. */
  dataTypeModifier: number;
  /**
   * The wire format the column arrived in.
   *
   * `'binary'` where `pg` always says `'text'`, because that is what each
   * client asks the server for. It is the one field of the seven whose
   * value differs, and it reports what happened rather than what `pg`
   * would have reported.
   */
  format: 'binary' | 'text';
  /** The type's name, such as `int4` or `timestamptz`. */
  dataTypeName: string;
  /** The JavaScript type PostgreJS decodes this column into. */
  jsType: string;
  /** Whether the column is an array. */
  isArray?: boolean;
  /** OID of the element type, when the column is an array. */
  elementDataTypeID?: number;
}

/**
 * What a query answers with, shaped as `pg`'s `QueryResult`.
 *
 * Knex hands this object straight back from `knex.raw()`, and reads
 * `command`, `rows` and `rowCount` off it to shape everything else, so
 * its job is to look exactly like what a `pg` user already reads.
 */
export interface PostgrejsQueryResult<R = any> {
  /**
   * The first word of the server's command tag, as `pg` reports it:
   * `SELECT`, `INSERT`, `CREATE`.
   */
  command: string;
  /**
   * The whole command tag, which `pg` throws away - `CREATE INDEX` rather
   * than `CREATE`, `DROP VIEW` rather than `DROP`.
   *
   * An addition of this client, so code that reads it does not port back
   * to `pg`.
   */
  commandTag: string;
  /**
   * The count from the command tag, as `pg` reports it: rows affected for
   * INSERT, UPDATE, DELETE and MERGE, rows returned for SELECT and FETCH,
   * rows moved past for MOVE, and `null` for a command whose tag carries
   * no count.
   */
  rowCount: number | null;
  /** The rows, empty rather than absent when a statement returns none. */
  rows: R[];
  /** What the columns were. */
  fields: PostgrejsFieldInfo[];
}

/** The first word of a command tag, which is all `pg` keeps. */
function firstWord(tag: string): string {
  const space = tag.indexOf(' ');
  return space === -1 ? tag : tag.slice(0, space);
}

/** One column description, from PostgreJS's names to `pg`'s. */
function toFieldInfo(
  field: FieldInfo,
  format: 'binary' | 'text',
): PostgrejsFieldInfo {
  return {
    name: field.fieldName,
    tableID: field.tableId ?? 0,
    columnID: field.columnId ?? 0,
    dataTypeID: field.dataTypeId,
    dataTypeSize: field.fixedSize ?? -1,
    dataTypeModifier: field.modifier ?? -1,
    format,
    dataTypeName: field.dataTypeName,
    jsType: field.jsType,
    isArray: field.isArray,
    elementDataTypeID: field.elementDataTypeId,
  };
}

/**
 * A PostgreJS result as `pg` would have reported it.
 *
 * @param result What PostgreJS answered with.
 * @param format The wire format the columns were asked for in.
 * @returns The result in `pg`'s shape.
 */
/* The `?? []` and `?? null` defaults exist because PostgreJS leaves a field
   unset where there is nothing to report and `pg` says `[]` or `null` in the
   same place, and Knex's own `processResponse` reads them without checking.

   `rowCount` is PostgreJS's `rowCount`, not its `rowsAffected`. PostgreJS
   sets `rowsAffected` only for INSERT/UPDATE/DELETE/MERGE, on the grounds
   that what a SELECT reports is rows returned rather than rows affected;
   `pg` reports whatever count the command tag carried, for whatever command
   it was, and `null` for a command whose tag carries none. PostgreJS's
   `rowCount`, from 3.17.0 on, is that same figure. Before it, this package
   rebuilt the count from the command and the row array, which could not
   recover MOVE's or COPY's. */
export function toQueryResult<R = Row>(
  result: CommandResult,
  format: 'binary' | 'text' = 'binary',
): PostgrejsQueryResult<R> {
  const tag = result.command ?? '';
  const command = firstWord(tag);
  const rows = (result.rows ?? []) as R[];
  return {
    command,
    commandTag: tag,
    rowCount: result.rowCount ?? null,
    rows,
    fields: result.fields
      ? result.fields.map(field => toFieldInfo(field, format))
      : [],
  };
}
