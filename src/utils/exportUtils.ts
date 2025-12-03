import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export const exportChartAsPNG = async (elementId: string, filename: string, excludeSelector?: string) => {
  try {
    const element = document.getElementById(elementId);
    if (!element) {
      throw new Error(`Element with id ${elementId} not found`);
    }

    // Hide export buttons temporarily for individual charts
    const exportButtons = element.querySelectorAll('button');
    const originalDisplays: string[] = [];
    
    exportButtons.forEach((button, index) => {
      if (button.textContent?.includes('Export')) {
        originalDisplays[index] = button.style.display;
        button.style.display = 'none';
      }
    });

    // For dashboard export, hide additional interactive elements
    let hiddenElements: { element: HTMLElement; originalDisplay: string }[] = [];
    
    if (elementId === 'physician-dashboard') {
      // Hide all export buttons throughout the dashboard
      const allExportButtons = element.querySelectorAll('button');
      allExportButtons.forEach((button) => {
        if (button.textContent?.includes('Export') || button.textContent?.includes('Choose CSV File')) {
          hiddenElements.push({
            element: button as HTMLElement,
            originalDisplay: button.style.display
          });
          button.style.display = 'none';
        }
      });
      
      // Hide CSV uploader section
      let csvUploader: HTMLElement | null = null;
      const h3Elements = element.querySelectorAll('h3');
      for (const h3 of h3Elements) {
        if (h3.textContent?.includes('Update Data')) {
          csvUploader = h3.closest('.bg-white.rounded-lg.shadow-md.p-6') as HTMLElement;
          break;
        }
      }
      if (csvUploader) {
        hiddenElements.push({
          element: csvUploader,
          originalDisplay: csvUploader.style.display
        });
        csvUploader.style.display = 'none';
      }
      
      // Hide export options section
      let exportOptions: HTMLElement | null = null;
      for (const h3 of h3Elements) {
        if (h3.textContent?.includes('Export Options')) {
          exportOptions = h3.closest('.bg-white.rounded-lg.shadow-md.p-6') as HTMLElement;
          break;
        }
      }
      if (exportOptions) {
        hiddenElements.push({
          element: exportOptions,
          originalDisplay: exportOptions.style.display
        });
        exportOptions.style.display = 'none';
      }
      
      // Hide the entire bottom section with upload and export
      const bottomSections = element.querySelectorAll('.grid.grid-cols-1.lg\\:grid-cols-2.gap-6');
      const lastBottomSection = bottomSections[bottomSections.length - 1];
      if (lastBottomSection) {
        hiddenElements.push({
          element: lastBottomSection as HTMLElement,
          originalDisplay: (lastBottomSection as HTMLElement).style.display
        });
        (lastBottomSection as HTMLElement).style.display = 'none';
      }
    }
    const canvas = await html2canvas(element, {
      backgroundColor: '#ffffff',
      scale: 2,
      logging: false,
      useCORS: true,
      allowTaint: true
    });

    // Restore export buttons for individual charts
    exportButtons.forEach((button, index) => {
      if (button.textContent?.includes('Export')) {
        button.style.display = originalDisplays[index] || '';
      }
    });

    // Restore hidden elements for dashboard export
    hiddenElements.forEach(({ element, originalDisplay }) => {
      element.style.display = originalDisplay || '';
    });
    
    const link = document.createElement('a');
    link.download = `${filename}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  } catch (error) {
    // Restore export buttons in case of error for individual charts
    const element = document.getElementById(elementId);
    if (element) {
      const exportButtons = element.querySelectorAll('button');
      exportButtons.forEach((button) => {
        if (button.textContent?.includes('Export')) {
          button.style.display = '';
        }
      });
      
      // Restore all hidden elements in case of error for dashboard
      if (elementId === 'physician-dashboard') {
        const allButtons = element.querySelectorAll('button');
        allButtons.forEach((button) => {
          button.style.display = '';
        });
        
        const allSections = element.querySelectorAll('.bg-white.rounded-lg.shadow-md.p-6');
        allSections.forEach((section) => {
          (section as HTMLElement).style.display = '';
        });
      }
    }
    console.error('Error exporting chart:', error);
    alert('Error exporting chart. Please try again.');
  }
};

export const exportDashboardAsPDF = async () => {
  try {
    const dashboard = document.getElementById('physician-dashboard');
    if (!dashboard) {
      throw new Error('Dashboard element not found');
    }

    // Hide all export buttons throughout the dashboard
    const allExportButtons = dashboard.querySelectorAll('button');
    const hiddenButtons: { element: HTMLElement; originalDisplay: string }[] = [];
    
    allExportButtons.forEach((button) => {
      if (button.textContent?.includes('Export')) {
        hiddenButtons.push({
          element: button as HTMLElement,
          originalDisplay: button.style.display
        });
        button.style.display = 'none';
      }
    });

    // Create PDF
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    
    // Add title page
    pdf.setFontSize(24);
    pdf.text('Physician Engagement Dashboard', pageWidth / 2, 30, { align: 'center' });
    
    pdf.setFontSize(12);
    pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, pageWidth / 2, 45, { align: 'center' });
    
    // Capture metrics section
    const metricsSection = document.getElementById('metrics-section');
    if (metricsSection) {
      const metricsCanvas = await html2canvas(metricsSection, {
        backgroundColor: '#ffffff',
        scale: 1.5,
        logging: false
      });
      
      const metricsImgData = metricsCanvas.toDataURL('image/png');
      const metricsWidth = pageWidth - 20;
      const metricsHeight = (metricsCanvas.height * metricsWidth) / metricsCanvas.width;
      
      pdf.addImage(metricsImgData, 'PNG', 10, 60, metricsWidth, metricsHeight);
    }

    // Capture each chart individually
    const chartIds = [
      'volume-conversion-chart',
      'distribution-chart',
      'monthly-trends-chart',
      'time-completion-chart'
    ];

    for (let i = 0; i < chartIds.length; i++) {
      const chartElement = document.getElementById(chartIds[i]);
      if (chartElement) {
        pdf.addPage();
        
        const canvas = await html2canvas(chartElement, {
          backgroundColor: '#ffffff',
          scale: 1.5,
          logging: false
        });

        const imgData = canvas.toDataURL('image/png');
        const imgWidth = pageWidth - 20;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        
        // Center the chart on the page
        const yPosition = (pageHeight - imgHeight) / 2;
        pdf.addImage(imgData, 'PNG', 10, yPosition, imgWidth, imgHeight);
      }
    }

    // Restore all hidden export buttons
    hiddenButtons.forEach(({ element, originalDisplay }) => {
      element.style.display = originalDisplay || '';
    });

    // Save the PDF
    pdf.save(`physician-engagement-dashboard-${new Date().toISOString().split('T')[0]}.pdf`);
  } catch (error) {
    // Restore buttons in case of error
    const dashboard = document.getElementById('physician-dashboard');
    if (dashboard) {
      const allButtons = dashboard.querySelectorAll('button');
      allButtons.forEach((button) => {
        if (button.textContent?.includes('Export')) {
          button.style.display = '';
        }
      });
    }
    console.error('Error exporting dashboard:', error);
    alert('Error exporting dashboard. Please try again.');
  }
};

export const exportDataAsCSV = (data: any[], filename: string) => {
  try {
    if (!data || data.length === 0) {
      alert('No data to export');
      return;
    }

    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => 
        headers.map(header => {
          const value = row[header];
          // Escape commas and quotes in CSV
          if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
            return `"${value.replace(/"/g, '""')}"`;
          }
          return value;
        }).join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}.csv`;
    link.click();
  } catch (error) {
    console.error('Error exporting CSV:', error);
    alert('Error exporting data. Please try again.');
  }
};