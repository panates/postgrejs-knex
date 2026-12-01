import { expect } from 'expect';
import type { CommandResult } from 'postgrejs';
import { toQueryResult } from '../../src/index.js';

describe('result', () => {
  it('keeps the first word of the command tag, as pg does', () => {
    const result = toQueryResult({ command: 'CREATE INDEX' } as CommandResult);
    expect(result.command).toBe('CREATE');
  });

  it('keeps the whole command tag as well, which pg throws away', () => {
    const result = toQueryResult({ command: 'CREATE INDEX' } as CommandResult);
    expect(result.commandTag).toBe('CREATE INDEX');
  });

  it("takes the tag's count from PostgreJS", () => {
    const result = toQueryResult({
      command: 'UPDATE',
      rowsAffected: 3,
      rowCount: 3,
    } as CommandResult);
    expect(result.rowCount).toBe(3);
  });

  it('counts rows returned for a select, which reports no rows affected', () => {
    const result = toQueryResult({
      command: 'SELECT',
      rows: [{ a: 1 }, { a: 2 }],
      rowCount: 2,
    } as CommandResult);
    expect(result.rowCount).toBe(2);
  });

  it('counts a MOVE, which returns no rows', () => {
    // Only the tag knows how far a MOVE went.
    const result = toQueryResult({
      command: 'MOVE',
      rowCount: 3,
    } as CommandResult);
    expect(result.rowCount).toBe(3);
  });

  it('answers a null count where the tag carries none', () => {
    // `show` returns a row and carries no count in its tag, which is what
    // `pg` reports as null.
    for (const command of ['BEGIN', 'SHOW']) {
      const result = toQueryResult({
        command,
        rows: command === 'SHOW' ? [{ a: 1 }] : undefined,
      } as CommandResult);
      expect(result.rowCount).toBeNull();
    }
  });

  it('answers an empty row array where PostgreJS leaves it unset', () => {
    const result = toQueryResult({ command: 'INSERT' } as CommandResult);
    expect(result.rows).toEqual([]);
  });

  it('answers an empty field list where PostgreJS leaves it unset', () => {
    const result = toQueryResult({ command: 'INSERT' } as CommandResult);
    expect(result.fields).toEqual([]);
  });

  it('answers an empty command for a result that carries no tag', () => {
    const result = toQueryResult({} as CommandResult);
    expect(result.command).toBe('');
    expect(result.commandTag).toBe('');
  });

  it("names each column the way pg names it, and keeps PostgreJS's own", () => {
    const result = toQueryResult({
      command: 'SELECT',
      rows: [],
      fields: [
        {
          fieldName: 'id',
          tableId: 42,
          columnId: 1,
          dataTypeId: 23,
          dataTypeName: 'int4',
          jsType: 'number',
          isArray: false,
          fixedSize: 4,
        },
      ],
    } as CommandResult);
    expect(result.fields[0]).toEqual({
      name: 'id',
      tableID: 42,
      columnID: 1,
      dataTypeID: 23,
      dataTypeSize: 4,
      dataTypeModifier: -1,
      format: 'binary',
      dataTypeName: 'int4',
      jsType: 'number',
      isArray: false,
      elementDataTypeID: undefined,
    });
  });

  it('reports a variable-width column the way pg does, as -1', () => {
    const result = toQueryResult({
      command: 'SELECT',
      rows: [],
      fields: [
        {
          fieldName: 'name',
          dataTypeId: 25,
          dataTypeName: 'text',
          jsType: 'string',
        },
      ],
    } as CommandResult);
    expect(result.fields[0].dataTypeSize).toBe(-1);
    expect(result.fields[0].dataTypeModifier).toBe(-1);
    expect(result.fields[0].tableID).toBe(0);
    expect(result.fields[0].columnID).toBe(0);
  });
});
