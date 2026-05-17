export const generateContractContent = (data: any) => {
  return `
MASTER SERVICE AGREEMENT

This Master Service Agreement (the "Agreement") is made and entered into as of ${data.startDate} (the "Effective Date"), by and between:

${data.agencyName} ("Agency"), with a principal place of business at ${data.agencyAddress || '[Agency Address]'}, and ${data.clientName} ("Client"), with a principal place of business at ${data.businessName}.

1. SERVICES
Agency shall provide the following services to Client:
${data.serviceDescription}

2. FEES AND PAYMENT
2.1. Fees. Client agrees to pay the full setup fee before work begins. Setup fees may be paid in full or through available installment options such as Afterpay, if eligible.
2.2. Monthly Service. Monthly service fees begin after project launch and are billed automatically based on the selected plan.
2.3. Late Payments. Any payment not received within 15 days of the due date shall accrue interest at the rate of 1.5% per month.

3. TERM AND TERMINATION
3.1. Term. This Agreement shall commence on the Effective Date and continue until ${data.endDate}, or until the Services are completed.
3.2. Termination for Convenience. Either party may terminate this Agreement upon 30 days' written notice to the other party.
3.3. Termination for Cause. Either party may terminate this Agreement immediately if the other party breaches any material term of this Agreement.

4. INTELLECTUAL PROPERTY
4.1. Work Product. Upon full and final payment of all fees, Agency hereby assigns to Client all right, title, and interest in and to the deliverables created specifically for Client under this Agreement ("Work Product").
4.2. Agency Background IP. Agency retains all rights to its pre-existing tools, methodologies, and software used to perform the Services.

5. CONFIDENTIALITY
Each party agrees to maintain the confidentiality of the other party's proprietary information and not to disclose it to any third party without prior written consent.

6. WARRANTIES AND LIMITATION OF LIABILITY
6.1. Warranty. Agency warrants that the Services will be performed in a professional and workmanlike manner.
6.2. Limitation of Liability. TO THE MAXIMUM EXTENT PERMITTED BY LAW, AGENCY'S TOTAL LIABILITY UNDER THIS AGREEMENT SHALL BE LIMITED TO THE TOTAL FEES PAID BY CLIENT UNDER THIS AGREEMENT.

7. INDEMNIFICATION
Client shall indemnify and hold Agency harmless from any claims, damages, or expenses arising out of Client's use of the Work Product or breach of this Agreement.

8. GOVERNING LAW
This Agreement shall be governed by the laws of the State of ${data.state || 'California'}.

9. MISCELLANEOUS
9.1. Independent Contractor. Agency is an independent contractor, not an employee or agent of Client.
9.2. Entire Agreement. This Agreement constitutes the entire agreement between the parties.

IN WITNESS WHEREOF, the parties have executed this Agreement as of the Effective Date.

AGENCY:                                 CLIENT:

_________________________               _________________________
Name: ${data.agencyName}                Name: ${data.contactName}
Title: Authorized Representative        Title: Authorized Representative
`;
};
