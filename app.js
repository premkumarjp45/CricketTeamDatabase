const express = require('express')
const {open} = require('sqlite')
const sqlite = require('sqlite3')
const path = require('path')
const app = express()
const dbPath = path.join(__dirname, 'cricketTeam.db')
app.use(express.json())
let db = null

const connectDb = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite.Database,
    })
    console.log('database connected successfull')
    app.listen(3000, () => {
      console.log('server is working')
    })
  } catch (e) {
    console.log('Database errror')
  }
}

connectDb()

//APIs

app.get('/', (req, res) => {
  return res.send('API WORKING')
})

//API 1
app.get('/players/', async (req, res) => {
  const getQuery = `
    SELECT 
      player_id AS playerId , 
      player_name AS playerName , 
      jersey_number AS jerseyNumber , 
      role

    FROM 
    cricket_team;
    `
  const getData = await db.all(getQuery)
  //console.log(getData)
  res.status(200).send(getData)
})
// API 2
app.post('/players/', async (req, res) => {
  const {playerName, jerseyNumber, role} = req.body
  //  console.log(playerName, jerseyNumber, role)

  const getQuery = `
  INSERT INTO cricket_team(player_name , jersey_number,role)
  VALUES(?,?,?);
  `
  await db.run(getQuery, playerName, jerseyNumber, role)

  return res.status(200).send('Player Added to Team')
})

//API 3

app.get('/players/:playerId/', async (req, res) => {
  const {playerId} = req.params
  //console.log(playerId)
  const getQuery = `
  SELECT 
  player_id AS playerId , 
  player_name AS playerName,
  jersey_number AS jerseyNumber , 
  role
  FROM cricket_team 
  WHERE player_id LIKE ? ;
  `

  const getData = await db.get(getQuery, playerId)
  if (!getData) {
    //console.log('Player is not Present')
    return res.send('Invalid PlayerId')
  }
  return res.status(200).send(getData)
})

//API 4

app.put('/players/:playerId/', async (req, res) => {
  const {playerId} = req.params
  const {playerName, jerseyNumber, role} = req.body
  const getQuery = `
  UPDATE cricket_team 
  SET player_name = ? , jersey_number = ? , role = ? 
  WHERE player_id = ? ;
    `

  const getData = await db.run(
    getQuery,
    playerName,
    jerseyNumber,
    role,
    playerId,
  )

  if (!getData) {
    //console.log('Player is not Present')
    return res.send('Invalid PlayerId')
  }
  return res.status(200).send('Player Details Updated')
})

// API 5

app.delete('/players/:playerId/', async (req, res) => {
  const {playerId} = req.params

  const getQuery = `
  DELETE FROM cricket_team 
  WHERE player_id = ? ;
  `
  await db.run(getQuery, playerId)
  return res.status(200).send('Player Removed')
})

module.exports = app
