require('dotenv').config();
const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const Person = require('./models/person');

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

app.get('/api/persons', (request, response) => {
    Person.find({}).then((persons) => {
        response.json(persons);
    });
});

app.get('/info', (request, response) => {
    const dateNow = new Date(Date.now());
    response.send('Phonebook has info for 4 <br/> ' + dateNow.toUTCString());
});

app.get('/api/persons/:id', (request, response, next) => {
    Person.findById(request.params.id)
        .then((person) => {
            response.json(person);
        })
        .catch((error) => next(error));
});

app.post('/api/persons/', (request, response, next) => {
    const body = request.body;

    const person = new Person({
        name: body.name,
        number: body.number,
    });

    person
        .save()
        .then((savedPerson) => {
            response.json(savedPerson);
        })
        .catch((error) => {
            next(error);
        });
});

app.put('/api/persons/:id', (request, response, next) => {
    const body = request.body;
    const { name, number } = request.body;

    Person.findByIdAndUpdate(
        request.params.id,
        { name, number },
        {
            returnDocument: 'after',
            runValidators: true,
            context: 'query',
        }
    )
        .then((result) => {
            response.json(result);
        })
        .catch((error) => {
            next(error);
        });
});

app.delete('/api/persons/:id', (request, response) => {
    Person.findByIdAndDelete(request.params.id)
        .then((result) => {
            response.status(204).end();
        })
        .catch((error) => {
            next(error);
        });
});

const unknownEndpoint = (request, response) => {
    response.status(404).send({ error: 'unknown endpoint' });
};
app.use(unknownEndpoint);

const errorHandler = (error, request, response, next) => {
    console.error(error.message);

    if (error.name === 'CastError') {
        return response.status(400).send({ error: 'malformatted id' });
    } else if (error.name === 'ValidationError') {
        return response.status(400).json({ error: error.message });
    }

    next(error);
};
app.use(errorHandler);

const PORT = process.env.PORT || 3001;

app.listen(PORT);
console.log(`Server running on port ${PORT}`);
