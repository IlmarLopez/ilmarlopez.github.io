export interface PathStep {
  /** What happens at this point of a request. */
  moment: string
  layer: string
  /** A few names, not the whole list: the layer is the claim. */
  examples: string
  /** Where the work happens: the one plate with the accent. */
  main?: boolean
}

/** A request, from the door to what stays. */
export const requestPath: readonly PathStep[] = [
  { moment: 'A request comes in', layer: 'APIs', examples: 'API Gateway, REST' },
  { moment: 'The work happens', layer: 'Compute', examples: 'Lambda, ECS', main: true },
  { moment: 'Longer processes', layer: 'Workflows', examples: 'Step Functions, EventBridge' },
  { moment: 'What stays', layer: 'Data', examples: 'DynamoDB, database design' },
]

export const pathLead = 'I build and run backends on AWS infrastructure.'

export const practice = 'In Go and Python, keeping business logic apart from AWS, with unit tests, observability and metrics. Infrastructure as code with AWS CDK.'

export const frontend: readonly string[] = ['TypeScript', 'Vue', 'Nuxt', 'Tailwind CSS']

export const spokenLanguages = 'Spanish, native. English, technical.'
