import 'dotenv/config';
import readline from 'readline';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

if (!process.env.OPENAI_API_KEY) {
  console.error('Error: OPENAI_API_KEY environment variable is not set');
  process.exit(1);
}

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const messages = [];

function askQuestion() {
  rl.question('\nYou: ', async (input) => {
    if (input.toLowerCase() === 'exit' || input.toLowerCase() === 'quit') {
      console.log('\nGoodbye!');
      rl.close();
      return;
    }

    if (!input.trim()) {
      askQuestion();
      return;
    }

    messages.push({ role: 'user', content: input });

    try {
      process.stdout.write('\nAssistant: ');
      const stream = await openai.chat.completions.create({
        model: 'gpt-4',
        messages: messages,
        stream: true,
      });

      let assistantMessage = '';
      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || '';
        if (content) {
          process.stdout.write(content);
          assistantMessage += content;
        }
      }
      console.log('');

      if (assistantMessage) {
        messages.push({ role: 'assistant', content: assistantMessage });
      }

      askQuestion();
    } catch (error) {
      console.error('\nError:', error.message);
      messages.pop();
      askQuestion();
    }
  });
}

console.log('OpenAI Chat CLI');
console.log('Type your message and press Enter. Type "exit" or "quit" to end the conversation.\n');
askQuestion();

