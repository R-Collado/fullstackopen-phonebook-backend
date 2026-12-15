const express = require('express');
const morgan = require('morgan');
const cors = require('cors');

const app = express();

morgan.token('body-params', (req, res) => {
    const body = JSON.stringify(req.body);

    console.log(body);

    return body;
});

app.use(express.json());
app.use(express.static('dist'));
app.use(cors());
app.use(morgan(':method :status :body-params '));

const generateId = () => {
    return Math.floor(Math.random() * 1000);
};

const isNameInUse = (name) => {
    return persons.find((person) => person.name === name);
};

// const requestLogger = (request, response, next) => {
//     console.log('Method: ', request.method);
//     console.log('Path: ', request.path);
//     console.log('Body: ', request.body);
//     console.log('---');
//     next();
// };

// app.use(requestLogger);

let persons = [
    {
        name: 'Arto Hellas',
        number: '040-1234567',
        id: 1,
    },
    {
        name: 'Dan Abramov',
        number: '12-43-234345',
        id: 2,
    },
    {
        name: 'Jarad Higgins',
        number: '99-99-999999',
        id: 3,
    },
    {
        name: 'Ada Lovelace',
        number: '39-44-5323523',
        id: 4,
    },
];

app.get('/api/persons', (request, response) => {
    console.log(persons);
    response.json(persons);
});

app.get('/info', (request, response) => {
    const dateNow = new Date(Date.now());
    response.send('Phonebook has info for 4 <br/> ' + dateNow.toUTCString());
});

app.get('/api/persons/:id', (request, response) => {
    const desiredPerson = persons.find(
        (person) => person.id === request.params.id
    );

    if (!desiredPerson) response.status(404).send();

    response.send(desiredPerson);
});

app.post('/api/persons/', (request, response) => {
    const body = request.body;
    if (!body.name || !body.number) {
        return response.status(400).json({
            error: 'content missing',
        });
    }

    if (isNameInUse(body.name)) {
        return response.status(400).json({
            error: 'name must be unique',
        });
    }

    const newPerson = { ...body, id: generateId() };
    persons = persons.concat(newPerson);
    console.log(response.data);
    return response.send(newPerson);
});

app.delete('/api/persons/:id', (request, response) => {
    const id = Number(request.params.id);
    persons = persons.filter((person) => person.id !== id);

    response.status(204).end();
});

const unknownEndpoint = (request, response) => {
    response.status(404).send({ error: 'unknown endpoint' });
};

const PORT = process.env.PORT || 3001;

app.use(unknownEndpoint);
app.listen(PORT);
console.log(`Server running on port ${PORT}`);
