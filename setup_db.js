import postgres from 'postgres';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

async function setup() {
  const targetDbUrl = process.env.DATABASE_URL;
  if (!targetDbUrl) {
    console.error("ERROR: DATABASE_URL no está definida en el archivo .env");
    process.exit(1);
  }

  // Obtenemos la URL de conexión base para crear la base de datos
  const defaultDbUrl = targetDbUrl.substring(0, targetDbUrl.lastIndexOf('/')) + '/postgres';

  const defaultSql = postgres(defaultDbUrl);
  try {
    await defaultSql`CREATE DATABASE prototipogestiondb`;
    console.log("Base de datos 'prototipogestiondb' creada exitosamente.");
  } catch (err) {
    if (err.code === '42P04') { // DB already exists
      console.log("La base de datos 'prototipogestiondb' ya existe.");
    } else {
      console.log("ADVERTENCIA: Error al crear la BD:", err.message);
    }
  } finally {
    await defaultSql.end();
  }

  const targetSql = postgres(targetDbUrl);
  try {
    const __dirname = path.resolve();
    const schemaPath = path.join(__dirname, 'server', 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    await targetSql.unsafe(schemaSql);
    console.log("Esquema schema.sql aplicado exitosamente sobre prototipogestiondb.");
  } catch (err) {
    console.log("ERROR aplicando el esquema:", err.message);
  } finally {
    await targetSql.end();
  }
}
setup();
