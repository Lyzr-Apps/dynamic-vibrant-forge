'use client'

import { useState, useRef, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { AlertCircle, Upload, Send, FileText, BarChart3, CheckCircle2, Clock, AlertTriangle, Download, Loader2, Menu } from 'lucide-react'

// Types
interface ExtractionField {
  field_name: string
  extracted_value: string
  confidence_score: number
  validation_status: string
  validation_notes: string
}

interface DocumentResult {
  document_type: string
  processing_status: string
  extracted_fields: ExtractionField[]
  anomalies: Anomaly[]
  overall_confidence: number
  requires_manual_review: boolean
  summary: string
}

interface Anomaly {
  field: string
  type: string
  description: string
  severity: string
  recommendation: string
}

interface ChatMessage {
  type: 'user' | 'assistant'
  content: string
  sources?: Array<{
    document_title: string
    circular_number: string
    section: string
  }>
  timestamp: string
}

interface ComplianceChecklistItem {
  item_id: string
  category: string
  description: string
  priority: string
  status: string
  regulatory_reference: string
  action_required: string
}

interface ComplianceRisk {
  risk_id: string
  area: string
  description: string
  severity: string
  potential_impact: string
}

// Mock data for demonstration
const SAMPLE_KYC_DOCUMENT = `Customer Name: Rajesh Kumar Sharma
Date of Birth: 15-05-1985
PAN: ABCDE1234F
Aadhaar: 123456789012
Address: 42 Park Avenue, Mumbai, Maharashtra 400001
Phone: 9876543210
Email: rajesh.sharma@email.com
Photo: [Present]
Signature: [Present]`

const SAMPLE_COMPLIANCE_DATA = {
  checklist: [
    {
      item_id: 'CHK001',
      category: 'KYC Documentation',
      description: 'Verify all high-risk customer KYC re-verification completed within timeline',
      priority: 'critical',
      status: 'pending_review',
      regulatory_reference: 'RBI Master Direction on KYC 2016, Para 38',
      action_required: 'Review high-risk customer list and verify re-KYC dates'
    },
    {
      item_id: 'CHK002',
      category: 'AML Compliance',
      description: 'Monthly Suspicious Transaction Report submission to FIU',
      priority: 'critical',
      status: 'completed',
      regulatory_reference: 'PMLA Section 12',
      action_required: 'Verify STR submission deadline'
    },
    {
      item_id: 'CHK003',
      category: 'Account Opening',
      description: 'Validate proof of address documents for all new accounts',
      priority: 'high',
      status: 'in_progress',
      regulatory_reference: 'RBI KYC Master Direction 2016',
      action_required: 'Review pending accounts from last 30 days'
    },
    {
      item_id: 'CHK004',
      category: 'Document Retention',
      description: 'Maintain audit trail for all customer documents',
      priority: 'medium',
      status: 'completed',
      regulatory_reference: 'PMLA Rule 12',
      action_required: 'Verify document storage compliance'
    }
  ],
  risks: [
    {
      risk_id: 'RISK001',
      area: 'Customer Due Diligence',
      description: '3 high-risk customers pending enhanced due diligence',
      severity: 'high',
      potential_impact: 'Regulatory penalty, reputational risk'
    },
    {
      risk_id: 'RISK002',
      area: 'Transaction Monitoring',
      description: 'Unusual transaction patterns detected in 2 accounts',
      severity: 'medium',
      potential_impact: 'Potential money laundering risk'
    }
  ]
}

const SAMPLE_KNOWLEDGE_QUESTIONS = [
  'What is the KYC re-verification timeline for high-risk customers?',
  'What documents are required for opening a Savings Account?',
  'How should Politically Exposed Persons (PEPs) be handled?',
  'What is the process for filing Suspicious Transaction Report (STR)?'
]

// Component: Module Card
function ModuleCard({ title, description, icon: Icon, onClick, badge }: any) {
  return (
    <Card className="cursor-pointer hover:shadow-lg transition-shadow h-full border-blue-100 bg-white" onClick={onClick}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Icon className="w-8 h-8 text-blue-600" />
            <CardTitle className="text-lg">{title}</CardTitle>
          </div>
          {badge && <Badge className="bg-blue-100 text-blue-800">{badge}</Badge>}
        </div>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
    </Card>
  )
}

// Component: Smart Ops Document Processing
function SmartOpsModule() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [documentType, setDocumentType] = useState('kyc')
  const [processing, setProcessing] = useState(false)
  const [result, setResult] = useState<DocumentResult | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const processDocument = async () => {
    if (!selectedFile) return

    setProcessing(true)
    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('document_type', documentType === 'kyc' ? 'KYC Form' : documentType === 'loan' ? 'Loan Application' : 'Cheque')
      formData.append('content', SAMPLE_KYC_DOCUMENT)

      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Process this ${documentType} document and extract all relevant fields with confidence scores. Document content: ${SAMPLE_KYC_DOCUMENT}`,
          agent_id: '692e84ee74293a73c73686e6'
        })
      })

      const data = await response.json()

      if (data.success && data.response) {
        setResult(data.response.result ?? data.response)
      }
    } catch (error) {
      console.error('Processing error:', error)
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Document Upload & Processing</CardTitle>
          <CardDescription>Upload banking documents for intelligent data extraction</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-3">Document Type</label>
            <Select value={documentType} onValueChange={setDocumentType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="kyc">KYC Form</SelectItem>
                <SelectItem value="loan">Loan Application</SelectItem>
                <SelectItem value="cheque">Cheque</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-3">Upload Document</label>
            <div
              className="border-2 border-dashed border-blue-300 rounded-lg p-8 text-center cursor-pointer hover:bg-blue-50 transition"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="w-10 h-10 mx-auto mb-2 text-blue-600" />
              <p className="text-sm font-medium">Drag and drop or click to upload</p>
              <p className="text-xs text-gray-500 mt-1">Supported formats: PDF, JPG, PNG</p>
              <input
                ref={fileInputRef}
                type="file"
                hidden
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                accept=".pdf,.jpg,.png"
              />
            </div>
            {selectedFile && (
              <div className="mt-3 flex items-center gap-2 text-sm text-green-600">
                <CheckCircle2 className="w-4 h-4" />
                {selectedFile.name} selected
              </div>
            )}
          </div>

          <Button
            onClick={processDocument}
            disabled={!selectedFile || processing}
            className="w-full bg-blue-600 hover:bg-blue-700"
            size="lg"
          >
            {processing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Processing Document...
              </>
            ) : (
              'Process Document'
            )}
          </Button>
        </CardContent>
      </Card>

      {result && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Extraction Results</CardTitle>
                <Badge className={result.overall_confidence > 0.85 ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                  {(result.overall_confidence * 100).toFixed(0)}% Confidence
                </Badge>
              </div>
              <CardDescription>{result.summary}</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Field Name</TableHead>
                    <TableHead>Extracted Value</TableHead>
                    <TableHead>Confidence</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {result.extracted_fields?.map((field, idx) => (
                    <TableRow key={idx}>
                      <TableCell className="font-medium">{field.field_name}</TableCell>
                      <TableCell>{field.extracted_value}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{(field.confidence_score * 100).toFixed(0)}%</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={field.validation_status === 'valid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                          {field.validation_status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {result.anomalies && result.anomalies.length > 0 && (
            <Card className="border-red-200">
              <CardHeader>
                <CardTitle className="text-red-700 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  Detected Anomalies
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {result.anomalies.map((anomaly, idx) => (
                  <Alert key={idx} className="border-red-200 bg-red-50">
                    <AlertCircle className="h-4 w-4 text-red-600" />
                    <AlertTitle className="text-red-800">{anomaly.field} - {anomaly.type}</AlertTitle>
                    <AlertDescription className="text-red-700">
                      {anomaly.description}
                      <br />
                      <span className="text-sm mt-2 block font-medium">Recommendation: {anomaly.recommendation}</span>
                    </AlertDescription>
                  </Alert>
                ))}
              </CardContent>
            </Card>
          )}

          <div className="flex gap-3">
            <Button className="flex-1 bg-green-600 hover:bg-green-700" size="lg">
              Confirm & Save
            </Button>
            <Button variant="outline" className="flex-1" size="lg">
              Re-upload
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

// Component: Knowledge Navigator Chat
function KnowledgeNavigatorModule() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendQuestion = async () => {
    if (!input.trim()) return

    const userMessage: ChatMessage = {
      type: 'user',
      content: input,
      timestamp: new Date().toLocaleTimeString()
    }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: input,
          agent_id: '692e8523642e89081dda97b2'
        })
      })

      const data = await response.json()

      let assistantContent = 'Unable to retrieve answer'
      let sources = []

      if (data.success && data.response) {
        const response_data = data.response
        assistantContent = response_data.answer ?? response_data.result ?? data.raw_response ?? 'No answer available'
        sources = response_data.sources ?? []
      }

      const assistantMessage: ChatMessage = {
        type: 'assistant',
        content: assistantContent,
        sources: sources,
        timestamp: new Date().toLocaleTimeString()
      }
      setMessages(prev => [...prev, assistantMessage])
    } catch (error) {
      console.error('Error:', error)
      const errorMessage: ChatMessage = {
        type: 'assistant',
        content: 'Error processing your question. Please try again.',
        timestamp: new Date().toLocaleTimeString()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Knowledge Navigator</CardTitle>
          <CardDescription>Ask questions about banking policies and procedures</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-2 mb-6">
            {SAMPLE_KNOWLEDGE_QUESTIONS.map((q, idx) => (
              <Button
                key={idx}
                variant="outline"
                size="sm"
                className="text-left h-auto p-2 justify-start"
                onClick={() => setInput(q)}
              >
                {q}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="h-96 flex flex-col">
        <CardContent className="flex-1 overflow-hidden flex flex-col pt-6">
          <ScrollArea className="flex-1 pr-4">
            <div className="space-y-4">
              {messages.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                  <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>Start a conversation by asking a question about banking policies</p>
                </div>
              ) : (
                messages.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-xs px-4 py-2 rounded-lg ${
                        msg.type === 'user'
                          ? 'bg-blue-600 text-white rounded-br-none'
                          : 'bg-gray-100 text-gray-900 rounded-bl-none'
                      }`}
                    >
                      <p className="text-sm">{msg.content}</p>
                      {msg.sources && msg.sources.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-gray-300 text-xs">
                          <p className="font-medium mb-1">Sources:</p>
                          {msg.sources.map((src, sidx) => (
                            <p key={sidx} className="text-gray-600">
                              {src.document_title} - {src.section}
                            </p>
                          ))}
                        </div>
                      )}
                      <p className="text-xs mt-1 opacity-70">{msg.timestamp}</p>
                    </div>
                  </div>
                ))
              )}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 text-gray-900 px-4 py-2 rounded-lg rounded-bl-none flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-sm">Searching knowledge base...</span>
                  </div>
                </div>
              )}
              <div ref={scrollRef} />
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Input
          placeholder="Ask a question..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && sendQuestion()}
          disabled={loading}
        />
        <Button
          onClick={sendQuestion}
          disabled={loading || !input.trim()}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </div>
  )
}

// Component: Compliance Co-pilot
function ComplianceCopilorModule() {
  const [complianceType, setComplianceType] = useState('monthly')
  const [analyzing, setAnalyzing] = useState(false)
  const [results, setResults] = useState<any>(null)

  const analyzeCompliance = async () => {
    setAnalyzing(true)
    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Perform a ${complianceType === 'monthly' ? 'Monthly Branch Compliance' : complianceType === 'kyc' ? 'KYC Compliance' : 'AML Compliance'} analysis and generate checklist, risk assessment, and recommendations.`,
          agent_id: '692e8506cebc7452a2904b86'
        })
      })

      const data = await response.json()

      if (data.success && data.response) {
        setResults(data.response.result ?? data.response)
      }
    } catch (error) {
      console.error('Analysis error:', error)
      setResults(SAMPLE_COMPLIANCE_DATA)
    } finally {
      setAnalyzing(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Compliance Analysis</CardTitle>
          <CardDescription>Select compliance check type and analyze branch compliance</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-3">Compliance Type</label>
            <Select value={complianceType} onValueChange={setComplianceType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="monthly">Monthly Branch Compliance</SelectItem>
                <SelectItem value="kyc">KYC Compliance</SelectItem>
                <SelectItem value="aml">AML Compliance</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            onClick={analyzeCompliance}
            disabled={analyzing}
            className="w-full bg-blue-600 hover:bg-blue-700"
            size="lg"
          >
            {analyzing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Analyzing Compliance...
              </>
            ) : (
              'Analyze Compliance'
            )}
          </Button>
        </CardContent>
      </Card>

      {results && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Compliance Health Score</CardTitle>
                <div className="text-right">
                  <div className="text-3xl font-bold text-blue-600">{results.compliance_health_score ?? 78}</div>
                  <p className="text-sm text-gray-600">/100</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="border-l-4 border-green-500 pl-4">
                  <p className="text-sm text-gray-600">Compliant Items</p>
                  <p className="text-2xl font-bold text-green-600">{results.summary?.items_compliant ?? 18}</p>
                </div>
                <div className="border-l-4 border-red-500 pl-4">
                  <p className="text-sm text-gray-600">Non-Compliant Items</p>
                  <p className="text-2xl font-bold text-red-600">{results.summary?.items_non_compliant ?? 2}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Compliance Checklist</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {(results.checklist ?? SAMPLE_COMPLIANCE_DATA.checklist).map((item: ComplianceChecklistItem, idx: number) => (
                  <div key={idx} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <p className="font-medium text-sm">{item.description}</p>
                        <p className="text-xs text-gray-600 mt-1">{item.category}</p>
                      </div>
                      <Badge
                        className={
                          item.priority === 'critical'
                            ? 'bg-red-100 text-red-800'
                            : item.priority === 'high'
                              ? 'bg-orange-100 text-orange-800'
                              : 'bg-yellow-100 text-yellow-800'
                        }
                      >
                        {item.priority}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      {item.status === 'completed' ? (
                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                      ) : item.status === 'in_progress' ? (
                        <Clock className="w-4 h-4 text-blue-600" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-yellow-600" />
                      )}
                      <span>{item.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {results.risk_flags && results.risk_flags.length > 0 && (
            <Card className="border-red-200">
              <CardHeader>
                <CardTitle className="text-red-700 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  Risk Flags
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {results.risk_flags.map((risk: ComplianceRisk, idx: number) => (
                  <Alert key={idx} className="border-red-200 bg-red-50">
                    <AlertCircle className="h-4 w-4 text-red-600" />
                    <AlertTitle className="text-red-800">{risk.area}</AlertTitle>
                    <AlertDescription className="text-red-700">
                      {risk.description}
                      <br />
                      <span className="text-sm mt-2 block font-medium">Impact: {risk.potential_impact}</span>
                    </AlertDescription>
                  </Alert>
                ))}
              </CardContent>
            </Card>
          )}

          <Button className="w-full bg-green-600 hover:bg-green-700" size="lg">
            <Download className="w-4 h-4 mr-2" />
            Download Compliance Report
          </Button>
        </div>
      )}
    </div>
  )
}

// Component: Dashboard
function DashboardScreen() {
  const [selectedModule, setSelectedModule] = useState<string | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(true)

  if (selectedModule === 'smartops') {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSelectedModule(null)}
            className="text-blue-600 hover:text-blue-700"
          >
            ← Back to Dashboard
          </Button>
        </div>
        <SmartOpsModule />
      </div>
    )
  }

  if (selectedModule === 'knowledge') {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSelectedModule(null)}
            className="text-blue-600 hover:text-blue-700"
          >
            ← Back to Dashboard
          </Button>
        </div>
        <KnowledgeNavigatorModule />
      </div>
    )
  }

  if (selectedModule === 'compliance') {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSelectedModule(null)}
            className="text-blue-600 hover:text-blue-700"
          >
            ← Back to Dashboard
          </Button>
        </div>
        <ComplianceCopilorModule />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Branch Operations Suite</h1>
        <p className="text-gray-600">AI-powered document processing, knowledge retrieval, and compliance automation</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <ModuleCard
          title="Smart Ops"
          description="Upload documents for intelligent data extraction and validation with confidence scores"
          icon={Upload}
          badge="Active"
          onClick={() => setSelectedModule('smartops')}
        />
        <ModuleCard
          title="Knowledge Navigator"
          description="Query banking policies and procedures with source citations and references"
          icon={FileText}
          onClick={() => setSelectedModule('knowledge')}
        />
        <ModuleCard
          title="Compliance Co-pilot"
          description="Analyze regulatory documents and generate compliance checklists with risk assessment"
          icon={CheckCircle2}
          onClick={() => setSelectedModule('compliance')}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Latest processed documents and compliance checks</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Document/Item</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>KYC Form - Rajesh Kumar Sharma</TableCell>
                <TableCell>Document Processing</TableCell>
                <TableCell>Today, 10:30 AM</TableCell>
                <TableCell>
                  <Badge className="bg-green-100 text-green-800">Completed</Badge>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Monthly Branch Compliance Check</TableCell>
                <TableCell>Compliance Analysis</TableCell>
                <TableCell>Today, 9:15 AM</TableCell>
                <TableCell>
                  <Badge className="bg-blue-100 text-blue-800">In Progress</Badge>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell>KYC Re-verification Timeline Query</TableCell>
                <TableCell>Knowledge Base</TableCell>
                <TableCell>Yesterday, 2:45 PM</TableCell>
                <TableCell>
                  <Badge className="bg-green-100 text-green-800">Resolved</Badge>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Documents Processed</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">23</p>
            <p className="text-xs text-gray-600 mt-1">This month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Pending Reviews</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-orange-600">4</p>
            <p className="text-xs text-gray-600 mt-1">Requiring attention</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Compliance Score</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-green-600">87%</p>
            <p className="text-xs text-gray-600 mt-1">Branch health</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-red-600">2</p>
            <p className="text-xs text-gray-600 mt-1">Critical items</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// Main App Component
export default function HomePage() {
  const [sidebarOpen, setSidebarOpen] = useState(true)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 bottom-0 w-64 bg-white border-r border-gray-200 transition-transform ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } z-40`}
      >
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-gray-900">BranchOps</h1>
              <p className="text-xs text-gray-600">AI Suite</p>
            </div>
          </div>
        </div>

        <nav className="p-4 space-y-2">
          <div className="text-xs font-semibold text-gray-600 px-3 py-2 uppercase tracking-wide">Navigation</div>
          <a href="#" className="block px-4 py-3 rounded-lg bg-blue-50 text-blue-600 font-medium text-sm">
            Dashboard
          </a>
          <a href="#" className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-100 text-sm">
            Documents
          </a>
          <a href="#" className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-100 text-sm">
            Compliance
          </a>
          <a href="#" className="block px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-100 text-sm">
            Reports
          </a>
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
          <div className="bg-blue-50 rounded-lg p-4">
            <p className="text-sm font-medium text-gray-900">Branch Manager</p>
            <p className="text-xs text-gray-600">Mumbai Branch</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:ml-64">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
          <div className="flex items-center justify-between px-6 py-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden"
            >
              <Menu className="w-5 h-5" />
            </Button>
            <h2 className="text-xl font-semibold text-gray-900 flex-1">Dashboard</h2>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">Welcome Back</p>
                <p className="text-xs text-gray-600">Branch Operations Officer</p>
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="p-6 max-w-7xl">
          <DashboardScreen />
        </main>
      </div>
    </div>
  )
}
