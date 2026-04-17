declare module 'capacitor-sqlite' {
  export interface IsConnectionResult {
    result: boolean
  }

  export interface SQLiteConnection {
    name: string
    readonly: boolean
  }

  export const CapacitorSQLite: {
    isConnection(database: string, readonly: boolean): Promise<IsConnectionResult>
    retrieveConnection(database: string, readonly: boolean): Promise<SQLiteConnection>
    createConnection(database: string, readonly: boolean, mode: string, version: number, readonly2: boolean): Promise<SQLiteConnection>
    open(connection: SQLiteConnection): Promise<void>
    closeConnection(database: string, readonly: boolean): Promise<void>
    execute(connection: SQLiteConnection, statements: string): Promise<void>
    query(connection: SQLiteConnection, statement: string, values?: any[]): Promise<{ values: any[] }>
  }
}
