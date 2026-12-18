export async function callModel(){
	try{
		const res = await fetch(`https://openrouter.ai/api/v1/responses` , {
			method : 'POST',
			headers : {
				"Content-Type" : "application/json",
				Authorization : `Bearer ${process.env.openrouterkey}`
			},
			body: JSON.stringify({
				"model" : "openrouter/free",
				"input" : 'What is capital of india ?'
			})
		})

		const data = await res.json() 

		console.log(`res : ${JSON.stringify(data , null , 2)}`)

		return data
	}catch(e){
		console.log(`Failed to call model`)
		throw e
	}
}

callModel()
