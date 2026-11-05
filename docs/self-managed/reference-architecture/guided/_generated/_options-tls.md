<!-- Generated from src/components/GuidedDeployment/model.js by generate.js. Don't edit. -->

Options for "How do users reach the web applications?", with the link key `tls`.

| Value   | Option                                   | Description                                                                                         | When it's available |
| ------- | ---------------------------------------- | --------------------------------------------------------------------------------------------------- | ------------------- |
| `http`  | Plain HTTP on port 80 (default)          | Open to the internet. Suited to a demonstration.                                                    | Always              |
| `https` | HTTPS with your certificate and DNS name | A certificate in AWS Certificate Manager and a DNS name that you control. Port 80 redirects to 443. | Always              |
