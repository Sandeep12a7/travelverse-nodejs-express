var express = require('express'); 
var app = express();
const { initializeApp, cert } = require('firebase-admin/app');
const { getFirestore} = require('firebase-admin/firestore');
var serviceAccount = require("./key1.json");
initializeApp({
    credential: cert(serviceAccount)
});
const db = getFirestore();
const bp = require("body-parser");
app.use(bp.json());
app.use(bp.urlencoded({ extended: true }));
app.set('view engine', 'ejs');
const axios = require('axios');
app.use(express.static("public"));
var passwordHash = require('password-hash');
const weatherCache = new Map();
const weatherRequests = new Map();
const WEATHER_CACHE_TTL_MS = 5 * 60 * 1000;
const WEATHER_TIMEOUT_MS = 5 * 1000;
// Shown when the weather service fails, times out, or WEATHER_API_KEY is not set.
const WEATHER_UNAVAILABLE = { temp: '--', climate: 'Weather unavailable', humidity: '--', windspeed: '--' };

function getWeather(query) {
    const cached = weatherCache.get(query);
    if (cached && cached.expiresAt > Date.now()) {
        return Promise.resolve(cached.data);
    }

    if (weatherRequests.has(query)) {
        return weatherRequests.get(query);
    }

    const Api = process.env.WEATHER_API_KEY ? `https://api.weatherapi.com/v1/current.json?key=${encodeURIComponent(process.env.WEATHER_API_KEY || '')}&q=${query}&aqi=no` : null;
    if (!Api) {
        return Promise.reject(new Error('WEATHER_API_KEY is not set'));
    }
    const request = axios.get(Api, { timeout: WEATHER_TIMEOUT_MS }).then((response) => {
        const current = response.data.current;
        const data = {
            temp: current.temp_c,
            climate: current.condition.text,
            humidity: current.humidity,
            windspeed: current.wind_kph
        };
        weatherCache.set(query, { data, expiresAt: Date.now() + WEATHER_CACHE_TTL_MS });
        return data;
    }).finally(() => {
        weatherRequests.delete(query);
    });

    weatherRequests.set(query, request);
    return request;
}

function renderDestination(res, view, query) {
    getWeather(query)
        .then((weather) => res.render(view, weather))
        .catch((error) => {
            console.error('weather unavailable for', query, '-', error.code || error.message);
            res.render(view, WEATHER_UNAVAILABLE);
        });
}
app.get('/signup', function (req, res) {  
    res.render(__dirname+'/views/'+'sign.ejs',{Response:""})  
    }) ;
app.post('/login', function (req, res) {  
        db.collection('data').where('Email','==',req.body.email).limit(1)
        .get()
        .then((docs)=>{
                if(docs.size>0){
                        res.render(__dirname+'/views/'+'sign.ejs',{Response:"Email Already Existed!!!"})
                }
                else{
                if(req.body.password!==req.body.re_password){
                        res.render(__dirname+'/views/'+'sign.ejs',{Response:"Password not matched!!!"})
                }
                else{
                        db.collection('data').add({
                                Email:req.body.email,
                                Password: passwordHash.generate(req.body.password),
                                
                                
                        
                            })
                            .then(() => {
                                res.render(__dirname+'/views/'+'login.ejs',{Response:"Successfully Registered!!!"});
                            })
                            .catch((error) => {
                                console.error('signup not saved:', error.code || error.message);
                                res.render(__dirname+'/views/'+'sign.ejs',{Response:"Registration failed. Please try again."});
                            });

                }
        }
})
    });

    app.get('/login', function (req, res) {  
        res.render(__dirname+'/views/'+'login.ejs',{Response:""})  
        }); 
    app.post('/states', function (req, res) {  
        db.collection('data').where('Email','==',req.body.email).get().then((docs)=>{
            let verified=false;
            docs.forEach((doc)=>{
                    verified=passwordHash.verify(req.body.password, doc.data().Password);
            });
            if(verified){
                    res.render("states")
            
            
            
            }
            else{
                res.render(__dirname+'/views/'+'login.ejs',{Response:"Invalid credentials"})
            }
        }).catch((error) =>{
            console.error(error)
            res.redirect('/login')
        })
    });

  
              
                
                    
// route name -> { view: template in views/ (without .ejs), query: WeatherAPI location }
const destinationWeatherQueries = {
    araku: { view: 'araku', query: 'araku' },
    bhadrachalam: { view: 'bhadrachalam', query: 'bhadrachalam' },
    birlamandir: { view: 'birlamandir', query: 'hyderabad' },
    charminar: { view: 'charminar', query: 'hyderabad' },
    cochin: { view: 'cochin', query: 'cochin' },
    coimbatore: { view: 'coimbator', query: 'coimbatore' },
    gokarna: { view: 'gokarna', query: 'gokarna' },
    golconda: { view: 'golconda', query: 'golconda' },
    hampi: { view: 'hampi', query: 'hampi' },
    kabini: { view: 'kabini', query: 'kabini' },
    kanyakumari: { view: 'kanyakumari', query: 'kanyakumari' },
    kodaikanal: { view: 'kodaikanal', query: 'kodaikanal' },
    kollam: { view: 'kollam', query: 'kollam' },
    madurai: { view: 'madurai', query: 'madurai' },
    chikmagalur: { view: 'chikmagalur', query: 'chikmagalur' },
    munnar: { view: 'munnar', query: 'munnar' },
    mysore: { view: 'mysore', query: 'mysore' },
    nandihills: { view: 'nandihills', query: 'nandi hills' },
    ooty: { view: 'ooty', query: 'ooty' },
    papikondhalu: { view: 'papikondhalu', query: 'papikondalu hills' },
    pondicherry: { view: 'pondicherry', query: 'pondicherry' },
    rajahmundry: { view: 'rajahmundry', query: 'rajahmundry' },
    tirupati: { view: 'tirupati', query: 'tirupati' },
    trissur: { view: 'trissur', query: 'trissur' },
    trivandrum: { view: 'trivandrum', query: 'trivandrum' },
    vanjangi: { view: 'vanjangi', query: 'vanjangi hills' },
    vijayawada: { view: 'vijayawada', query: 'vijayawada' },
    vizag: { view: 'vizag', query: 'visakhapatnam' },
    warangal: { view: 'warangal', query: 'warangal' },
    wayanad: { view: 'wayanad', query: 'kerala' }
};

Object.entries(destinationWeatherQueries).forEach(([route, { view, query }]) => {
    app.get(`/${route}`, function (req, res) {
        renderDestination(res, view, query);
    });
});
app.get('/andhra', function (req, res) {  
        res.render(__dirname+'/andhra.ejs')  
        }); 

app.get('/tamilnadu', function (req, res) {  
        res.render(__dirname+'/tamilnadu.ejs')  
        }); 
app.get('/telangana', function (req, res) {  
        res.render(__dirname+'/telangana.ejs')  
        }); 
app.get('/karnataka', function (req, res) {  
        res.render(__dirname+'/karnataka.ejs')  
        }); 
app.get('/kerala', function (req, res) {  
        res.render(__dirname+'/kerala.ejs')  
        }); 




app.listen(3002);
