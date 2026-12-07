
import { OpenRouter } from '@openrouter/sdk';
import type { InputsUnion1, ResponsesRequestToolFunction } from '@openrouter/sdk/models';


const instructions = "You are a helpful assistant.";
const task = "What are the titles of some James Joyce books?";

const input: InputsUnion1[] = [
  {
    role: "user",
    content: task,
  }
];

const openrouter = new OpenRouter({
	apiKey : process.env.openrouterkey
})


const tools  : ResponsesRequestToolFunction[] = [{
	type : 'function',
	name : 'weatherApi'
	description : 'get weather in real time',
	parameters : {
		type : 'object',
		properties : {
			location : {
				type : 'string' 
			}
		}
	}
}]


async function test (){
	const response = await fetch('https://openrouter.ai/api/v1/responses', {
		method: 'POST',
		headers: {
			Authorization: 'Bearer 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',
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({
			model: 'openrouter/free',
			input: '2+2 = ?',
		}),
	});

	const data = await response.json();

	if(data.status != "completed"){
		console.log('failed to complete request')
		return 'failed to complete request'
	}


   //console.log(JSON.stringify(data , null , 2))
	const message = [...data.output].find(item=> item.type == 'message');
	console.log(message.content.find(r => r.type == 'output_text').text)
}

async function weatherApi(location : string){

	 const response = await fetch(`https://api.weatherapi.com/v1/current.json?key=36cb5dcbde9340ef8fc192254260512&q=${location}&aqi=yes`, {
		method : 'GET',
		headers : {
			'Content-Type' : 'application/json'
		}
	 })

	 const data = await response.json()
	 console.log(JSON.stringify(data , null , 2))
}

//test()
weatherApi('london')



