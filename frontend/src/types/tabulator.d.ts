declare module 'tabulator-tables' {
  import { Tabulator as TabulatorClass } from 'tabulator-tables/dist/js/tabulator_esm.mjs'

  export { TabulatorClass as TabulatorFull }
  export interface TabulatorOptions {
    [key: string]: any
  }

  export interface CellComponent {
    setValue(value: any): void
    getValue(): any
    getData(): any
    getRow(): RowComponent
    getColumn(): ColumnComponent
    getField(): string
  }

  export interface RowComponent {
    getData(): any
    updateCell(field: string, value: any): void
    getCell(field: string): CellComponent
  }

  export interface ColumnComponent {
    getData(): any
  }
}
