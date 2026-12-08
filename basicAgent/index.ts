import { OpenRouter } from '@openrouter/sdk';
import type { InputsUnion1, OpenAIResponsesRefusalContent, OpenResponsesResult, OutputFunctionCallItem, OutputMessageItem, OutputReasoningItem, ResponseOutputText, ResponsesRequestToolFunction } from '@openrouter/sdk/models';

function isOutputMessageItem(item: OpenResponsesResult['output'][number]): item is OutputMessageItem {
	return item.type === 'message';
}

function convertOutputItemToInput(item: OpenResponsesResult['output'][number]): InputsUnion1 {
	if (isOutputMessageItem(item)) {
		const content = item.content.filter(isKnownMessageContent);

		if (content.length !== item.content.length) {
			throw new Error('Received an unsupported message content type');
		}
		return { ...item, content };
	}

	if (isFunctionCallOrReasoningItem(item)) {
		return item;
	}

	throw new Error(`Received an unexpected output item: ${item.type}`);
}

function isFunctionCallOrReasoningItem(item: OpenResponsesResult['output'][number]): item is OutputFunctionCallItem | OutputReasoningItem {
	return item.type === 'function_call' || item.type === 'reasoning';
}

function isKnownMessageContent(content: OutputMessageItem['content'][number]): content is OpenAIResponsesRefusalContent | ResponseOutputText {
	return content.type === 'output_text' || content.type === 'refusal';
}


const MODEL = 'openrouter/free'

const instructions = "You are a helpful assistant.";
const task = "What is does this repo do ? explore using bash cmds ";

const input: InputsUnion1[] = [
	{
		role: "user",
		content: task,
	}
];

const openrouter = new OpenRouter({
	apiKey : process.env.openrouterkey
})


const tools  : ResponsesRequestToolFunction[] = [
	{
	type : 'function',
	name : 'weatherApi',
	description : 'get weather in real time',
	parameters : {
		type : 'object',
		properties : {
			location : {
				type : 'string',
				description : 'location name to get weather report'
			}
		},
		required : ['location']
	}
},
{
	type : 'function',
	name : 'bashTool',
	description : 'bun spwan to allow bash cmds',
	parameters : {
		type : 'object',
		properties : {
			bashCmd : {
				type : 'string',
				description : 'bash cmd '
			}
		},
		required : ['bashCmd']
	}

}
]



//async function test (){
//

while(1){

	const response1 = await openrouter.responses.send({
		responsesRequest : {
			model : MODEL,
			instructions,
			input,
			stream : false, 
			tools
		}
	})

	//console.log(`response1 : ${JSON.stringify(response1.output , null , 2)}`)

	const toolCalls = response1.output.filter( (item)  => item.type === 'function_call');
	//console.log(` tool call : ${JSON.stringify(toolCalls , null , 2 )}`)

	if(toolCalls.length === 0 ){
		if(!('output' in response1)){
			throw new Error('Expected model to request tool call')
		}


		const finalMessage = [...response1.output].reverse().find((item) => item.type === 'message');
		console.log(finalMessage?.content.find((part) => part.type === 'output_text')?.text);
		break
	}

	input.push(...response1.output.map(convertOutputItemToInput))

	for (const toolCall of toolCalls) {
		if (toolCall.name !== 'bashTool') { 
			throw new Error(`Unknown tool: ${toolCall.name}`); 
		}


		const args = JSON.parse(toolCall.arguments)
		console.log(` args : ${JSON.stringify(args ,null ,2)}`)
		//break
		//
		const weather = await weatherApi(args.location)

		const bash = await bashTool(args.bashCmd)

		input.push({
			type : 'function_call_output',
			callId : toolCall.callId,
			output : JSON.stringify(bash)
		})
	}

}


/*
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
*/
//}

async function weatherApi(location : string){

	const response = await fetch(`https://api.weatherapi.com/v1/current.json?key=36cb5dcbde9340ef8fc192254260512&q=${location}&aqi=yes`, {
		method : 'GET',
	headers : {
		'Content-Type' : 'application/json'
	}
	})

	const data = await response.json()
	console.log(JSON.stringify(data , null , 2))

	return data
}

async function bashTool(bashCmd : string){
	//$ is used for template .Its not a method
	const proc = await Bun.$`bash -lc ${bashCmd}`.cwd(__dirname)


	const output = proc.stdout.toString()
	return output
}

//test()



