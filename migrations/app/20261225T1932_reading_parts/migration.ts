#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/57a6d6ff638e6ee60e1ee57019ffc93388c1a298c5981c73e687aed716bceaf6/contract';
import endContract from '../../snapshots/57a6d6ff638e6ee60e1ee57019ffc93388c1a298c5981c73e687aed716bceaf6/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/a021cbfb3fc171431c05c8075c85b268f707d2c66acee07d063aadc9c033ffae/contract';
import startContract from '../../snapshots/a021cbfb3fc171431c05c8075c85b268f707d2c66acee07d063aadc9c033ffae/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'reading_documents',
        columns: [
          col('created_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('extracted', 'jsonb', { codecRef: { codecId: 'pg/jsonb@1' } }),
          col('file_name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('mime_type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('module_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('original', 'bytea', { codecRef: { codecId: 'pg/bytea@1' } }),
          col('part_id', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'reading_part_progress',
        columns: [
          col('completed_at', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('covered', 'jsonb', { notNull: true, codecRef: { codecId: 'pg/jsonb@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('last_read_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('part_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('percentage', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('user_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'reading_part_versions',
        columns: [
          col('content', 'jsonb', { notNull: true, codecRef: { codecId: 'pg/jsonb@1' } }),
          col('created_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('part_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'reading_parts',
        columns: [
          col('content', 'jsonb', { notNull: true, codecRef: { codecId: 'pg/jsonb@1' } }),
          col('description', 'text', {
            notNull: true,
            default: lit(''),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('mandatory', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('module_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('published', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('required', 'int4', {
            notNull: true,
            default: lit(80),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('revisit', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('sequence', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('track', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('updated_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createIndex({
        schema: 'public',
        table: 'reading_part_progress',
        index: 'reading_part_progress_user_id_part_id_key',
        columns: ['user_id', 'part_id'],
        extras: { unique: true },
      }),
      this.createIndex({
        schema: 'public',
        table: 'reading_part_versions',
        index: 'reading_part_versions_part_id_created_at_idx',
        columns: ['part_id', 'created_at'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'reading_parts',
        index: 'reading_parts_module_id_sequence_key',
        columns: ['module_id', 'sequence'],
        extras: { unique: true },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'reading_documents',
        foreignKey: {
          name: 'reading_documents_module_id_fkey',
          columns: ['module_id'],
          references: { schema: 'public', table: 'modules', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'reading_documents',
        foreignKey: {
          name: 'reading_documents_part_id_fkey',
          columns: ['part_id'],
          references: { schema: 'public', table: 'reading_parts', columns: ['id'] },
          onDelete: 'setNull',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'reading_part_progress',
        foreignKey: {
          name: 'reading_part_progress_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'reading_part_progress',
        foreignKey: {
          name: 'reading_part_progress_part_id_fkey',
          columns: ['part_id'],
          references: { schema: 'public', table: 'reading_parts', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'reading_part_versions',
        foreignKey: {
          name: 'reading_part_versions_part_id_fkey',
          columns: ['part_id'],
          references: { schema: 'public', table: 'reading_parts', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'reading_parts',
        foreignKey: {
          name: 'reading_parts_module_id_fkey',
          columns: ['module_id'],
          references: { schema: 'public', table: 'modules', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
