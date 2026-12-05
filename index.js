import express from "express"
const app=express()
import session from "express-session"
import bcrypt from "bcryptjs"
import  mongoose from 'mongoose'
import  User from './model/user.model.js'


// Database connection
mongoose.connect('mongodb://127.0.0.1/user-crud')
.then(()=>console.log('Connected !'))


// middleware
app.use(express.urlencoded({extended:false})) // html ke form se html ka data acces karne ka laye 
app.use(express.json()) // for apis
app.set("view engine","ejs") // for ejs template


app.use(session({
    secret: 'secret123',
    resave: false,
    saveUninitialized: false
}))

let checkLogin = (req,res,next) =>{
    if(req.session.user){
        next()
    }else{
        res.redirect('/login')
    }
}

//Routes
app.get('/',checkLogin,(req,res)=>{
    res.send(`<h1>Home Page</h1> <p>Hello, ${req.session.user} </p> <a href="/logout">Log Out </a>`)
})

app.get('/profile',checkLogin,(req,res)=>{
    res.send(`<h1>Profile Page</h1> <p>Hello, ${req.session.user} </p> <a href="/logout">Log Out</a>`)
})

app.get('/login',(req,res)=>{
    if(req.session.user){
        res.redirect('/')
    }else{
        res.render('login', {error : null})
    }
})

app.get('/register',(req,res)=>{
    res.render('register',  {error : null})
})

app.post('/register',async (req, res) => {
  const {username, userpassword} = req.body
  const hasedPassword = await bcrypt.hash(userpassword, 10)

  await User.create({username, userpassword: hasedPassword})
  res.redirect('/login')
})


app.post('/login',async (req, res) => {
    const {username, userpassword} = req.body
    const user = await User.findOne({username})
    if(!user)  return res.render('login',{error : 'User not found'})

    const isMatch = await bcrypt.compare(userpassword, user.userpassword)
    if(!isMatch)  return res.render('login',{error : 'Invalid Password'})
        
        req.session.user=username
        res.redirect('/')
})

app.get('/logout',(req,res)=>{
    req.session.destroy(()=>{
        res.redirect('/login')
    })
})

app.listen(3000, () => {
    console.log('App listening on port 3000!');
});